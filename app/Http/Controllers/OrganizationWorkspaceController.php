<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\MappingTemplate;
use App\Models\Organization;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class OrganizationWorkspaceController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user !== null, 401);

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'country_code' => ['required', 'string', 'size:2'],
            'base_currency' => ['required', 'string', Rule::in(['EUR', 'HUF'])],
            'default_locale' => ['required', 'string', Rule::in(['hu', 'en', 'de'])],
            'default_target_margin_percent' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $organization = DB::transaction(function () use ($user, $validated, $request) {
            $baseSlug = Str::slug($validated['name']);
            if ($baseSlug === '') {
                $baseSlug = 'org';
            }

            $slug = $baseSlug;
            $counter = 2;
            while (Organization::where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }

            $org = Organization::create([
                'name' => trim($validated['name']),
                'slug' => $slug,
                'country_code' => strtoupper($validated['country_code']),
                'base_currency' => $validated['base_currency'],
                'default_locale' => $validated['default_locale'],
                'default_target_margin_percent' => $validated['default_target_margin_percent'],
                'is_demo' => false,
            ]);

            $org->users()->attach($user->id, [
                'role' => 'owner',
                'is_active' => true,
            ]);

            $this->seedDefaultMappingTemplates($org);

            AuditLog::create([
                'organization_id' => $org->id,
                'user_id' => $user->id,
                'action' => 'organization.created',
                'entity_type' => Organization::class,
                'entity_id' => $org->id,
                'metadata' => [
                    'name' => $org->name,
                    'base_currency' => $org->base_currency,
                ],
                'ip_address' => $request->ip(),
            ]);

            return $org;
        });

        $request->session()->put('active_organization_id', $organization->id);

        return redirect()->route('dashboard')
            ->with('status', sprintf('Új munkaterület létrehozva: %s', $organization->name));
    }

    public function switch(Request $request, Organization $organization): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user !== null, 401);

        $isMember = $user->organizations()
            ->where('organizations.id', $organization->id)
            ->wherePivot('is_active', true)
            ->exists();

        abort_unless($isMember, 403);

        $request->session()->put('active_organization_id', $organization->id);

        return redirect()->route('dashboard')
            ->with('status', sprintf('Aktív cég átváltva: %s', $organization->name));
    }

    private function seedDefaultMappingTemplates(Organization $org): void
    {
        MappingTemplate::create([
            'organization_id' => $org->id,
            'name' => 'SubPRO Heti Munkaidő Export',
            'import_type' => 'timesheets',
            'source_system_hint' => 'SubPRO',
            'column_map' => [
                'project_code' => 'Projekt_ID',
                'work_date' => 'Datum',
                'worker_ref' => 'Dolgozo_Kod',
                'hours' => 'Jovahagyott_Ora',
                'approval_status' => 'Statusz',
                'billable' => 'Szamlazhato',
                'client_rate_net' => 'Ugyfel_Oradij_Netto',
                'internal_cost_rate' => 'Belso_Orakoltseg',
                'currency' => 'Deviza',
                'external_reference' => 'Sor_ID',
            ],
        ]);

        MappingTemplate::create([
            'organization_id' => $org->id,
            'name' => 'Számlázó Export (Kimenő/Bejövő)',
            'import_type' => 'invoices',
            'source_system_hint' => 'Billingo / Számlázz.hu / ERP',
            'column_map' => [
                'project_code' => 'Projekt_Kod',
                'invoice_number' => 'Szamlaszam',
                'direction' => 'Irany',
                'issue_date' => 'Kiallitas_Datuma',
                'counterparty' => 'Partner',
                'net_amount' => 'Netto_Osszeg',
                'vat_amount' => 'AFA_Osszeg',
                'currency' => 'Deviza',
                'payment_status' => 'Fizetesi_Statusz',
                'external_reference' => 'Tetel_ID',
            ],
        ]);

        MappingTemplate::create([
            'organization_id' => $org->id,
            'name' => 'Költség és Alvállalkozói Sablon',
            'import_type' => 'costs',
            'source_system_hint' => 'Excel / Könyvelés',
            'column_map' => [
                'project_code' => 'Projekt_Kod',
                'cost_date' => 'Datum',
                'category' => 'Kategoria',
                'supplier_ref' => 'Szallito',
                'description' => 'Megnevezes',
                'net_amount' => 'Netto_Osszeg',
                'currency' => 'Deviza',
                'external_reference' => 'Bizonylat_ID',
            ],
        ]);
    }
}
