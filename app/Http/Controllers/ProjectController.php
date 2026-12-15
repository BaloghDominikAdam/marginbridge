<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Project;
use App\Services\ExceptionDetectionService;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProjectController extends Controller
{
    public function store(
        Request $request,
        TenantContext $tenantContext,
        ExceptionDetectionService $exceptionService,
    ): RedirectResponse {
        $orgId = (int) $tenantContext->id();

        $validated = $request->validate([
            'code' => [
                'required',
                'string',
                'max:64',
                Rule::unique('projects', 'code')->where('organization_id', $orgId),
            ],
            'name' => ['required', 'string', 'max:255'],
            'client_name' => ['required', 'string', 'max:255'],
            'country_code' => ['required', 'string', 'size:2'],
            'location' => ['nullable', 'string', 'max:255'],
            'currency' => ['required', 'string', Rule::in(['EUR', 'HUF', 'USD', 'GBP', 'CHF'])],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'contract_value_net' => ['nullable', 'numeric', 'min:0'],
            'budget_cost_net' => ['nullable', 'numeric', 'min:0'],
            'target_margin_percent' => ['required', 'numeric', 'min:0', 'max:100'],
            'status' => ['sometimes', 'string', Rule::in(['Draft', 'Active', 'On hold', 'Completed', 'Archived'])],
        ]);

        $project = Project::create([
            ...$validated,
            'status' => $validated['status'] ?? 'Active',
            'code' => strtoupper(trim($validated['code'])),
            'country_code' => strtoupper(trim($validated['country_code'])),
        ]);

        AuditLog::create([
            'organization_id' => $orgId,
            'user_id' => $request->user()?->id,
            'action' => 'project.created',
            'entity_type' => Project::class,
            'entity_id' => $project->id,
            'metadata' => ['code' => $project->code, 'name' => $project->name],
            'ip_address' => $request->ip(),
        ]);

        $exceptionService->recalculateForCurrentOrganization();

        return redirect()->route('projects.show', ['code' => $project->code])
            ->with('status', 'Projekt sikeresen létrehozva.');
    }

    public function update(
        Request $request,
        Project $project,
        TenantContext $tenantContext,
        ExceptionDetectionService $exceptionService,
    ): RedirectResponse {
        $orgId = (int) $tenantContext->id();
        abort_unless((int) $project->organization_id === $orgId, 404);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'client_name' => ['required', 'string', 'max:255'],
            'country_code' => ['sometimes', 'string', 'size:2'],
            'status' => ['required', 'string', Rule::in(['Draft', 'Active', 'On hold', 'Completed', 'Archived'])],
            'contract_value_net' => ['nullable', 'numeric', 'min:0'],
            'target_margin_percent' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        if (isset($validated['country_code'])) {
            $validated['country_code'] = strtoupper(trim($validated['country_code']));
        }

        $project->update($validated);

        AuditLog::create([
            'organization_id' => $orgId,
            'user_id' => $request->user()?->id,
            'action' => 'project.updated',
            'entity_type' => Project::class,
            'entity_id' => $project->id,
            'metadata' => [
                'code' => $project->code,
                'status' => $project->status,
                'contract_value_net' => $project->contract_value_net,
                'target_margin_percent' => $project->target_margin_percent,
            ],
            'ip_address' => $request->ip(),
        ]);

        $exceptionService->recalculateForCurrentOrganization();

        return redirect()->route('projects.show', ['code' => $project->code])
            ->with('status', 'Projekt adatai és árrés-paraméterei frissítve.');
    }
}
