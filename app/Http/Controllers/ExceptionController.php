<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\CostEntry;
use App\Models\Project;
use App\Models\ProjectException;
use App\Services\ExceptionDetectionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ExceptionController extends Controller
{
    public function updateStatus(Request $request, ProjectException $exception): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', Rule::in(['open', 'acknowledged', 'resolved', 'ignored'])],
        ]);

        $exception->update([
            'status' => $validated['status'],
            'resolved_by' => in_array($validated['status'], ['resolved', 'ignored'], true) ? $request->user()?->id : null,
            'resolved_at' => in_array($validated['status'], ['resolved', 'ignored'], true) ? now() : null,
        ]);

        AuditLog::create([
            'organization_id' => $exception->organization_id,
            'user_id' => $request->user()?->id,
            'action' => 'exception.status_changed',
            'entity_type' => ProjectException::class,
            'entity_id' => $exception->id,
            'metadata' => ['exception_code' => $exception->exception_code, 'status' => $validated['status']],
            'ip_address' => $request->ip(),
        ]);

        return back()->with('status', 'Eltérés státusza frissítve.');
    }

    public function assignOrphanCost(
        Request $request,
        CostEntry $costEntry,
        ExceptionDetectionService $exceptionService,
    ): RedirectResponse {
        $validated = $request->validate([
            'project_id' => ['required', 'integer', 'exists:projects,id'],
        ]);

        $project = Project::findOrFail($validated['project_id']);
        $costEntry->update([
            'project_id' => $project->id,
        ]);

        ProjectException::where('rule_key', 'unassigned_cost')
            ->where('external_reference', $costEntry->external_reference)
            ->update([
                'status' => 'resolved',
                'resolved_by' => $request->user()?->id,
                'resolved_at' => now(),
            ]);

        AuditLog::create([
            'organization_id' => $costEntry->organization_id,
            'user_id' => $request->user()?->id,
            'action' => 'cost.assigned',
            'entity_type' => CostEntry::class,
            'entity_id' => $costEntry->id,
            'metadata' => ['project_code' => $project->code],
            'ip_address' => $request->ip(),
        ]);

        $exceptionService->recalculateForCurrentOrganization();

        return back()->with('status', 'Költségtétel sikeresen hozzárendelve a projekthez.');
    }
}