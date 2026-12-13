<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\CostEntry;
use App\Models\ImportBatch;
use App\Models\InvoiceLine;
use App\Models\Project;
use App\Models\ProjectException;
use App\Models\TimeEntry;
use App\Support\TenantContext;
use Database\Seeders\MarginBridgeDemoSeeder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class OrganizationSettingsController extends Controller
{
    public function update(Request $request, TenantContext $tenantContext): RedirectResponse
    {
        $organization = $tenantContext->organization();
        abort_if($organization === null, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'default_target_margin_percent' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $organization->update($validated);

        AuditLog::create([
            'organization_id' => $organization->id,
            'user_id' => $request->user()?->id,
            'action' => 'organization.updated',
            'entity_type' => get_class($organization),
            'entity_id' => $organization->id,
            'metadata' => $validated,
            'ip_address' => $request->ip(),
        ]);

        return back()->with('status', 'Szervezeti beállítások mentve.');
    }

    public function resetDemo(Request $request, TenantContext $tenantContext): RedirectResponse
    {
        $organization = $tenantContext->organization();
        abort_if($organization === null || ! $organization->is_demo, 403);

        ProjectException::where('organization_id', $organization->id)->delete();
        TimeEntry::where('organization_id', $organization->id)->delete();
        CostEntry::where('organization_id', $organization->id)->delete();
        InvoiceLine::where('organization_id', $organization->id)->delete();
        ImportBatch::where('organization_id', $organization->id)->delete();
        Project::where('organization_id', $organization->id)->delete();

        app(MarginBridgeDemoSeeder::class)->run();

        return back()->with('status', 'Demó környezet visszaállítva az alapértelmezett állapotra.');
    }
}