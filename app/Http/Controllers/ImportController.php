<?php

namespace App\Http\Controllers;

use App\Models\ImportBatch;
use App\Models\MappingTemplate;
use App\Services\CsvImportService;
use App\Services\PlanLimitsService;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ImportController extends Controller
{
    public function stage(
        Request $request,
        CsvImportService $csvImportService,
        TenantContext $tenantContext,
    ): Response {
        $orgId = (int) $tenantContext->id();

        $validated = $request->validate([
            'import_type' => ['required', 'string', Rule::in(['timesheets', 'invoices', 'costs'])],
            'mapping_template_id' => [
                'nullable',
                'integer',
                Rule::exists('mapping_templates', 'id')->where('organization_id', $orgId),
            ],
            'file' => ['required', 'file', 'mimes:csv,txt,xlsx,xls', 'max:10240'],
            'column_map' => ['nullable', 'array'],
        ]);

        $template = isset($validated['mapping_template_id'])
            ? MappingTemplate::where('organization_id', $orgId)->find($validated['mapping_template_id'])
            : null;

        $batch = $csvImportService->stageCsvUpload(
            file: $request->file('file'),
            importType: $validated['import_type'],
            template: $template,
            customColumnMap: $validated['column_map'] ?? null,
            uploadedByUserId: $request->user()?->id,
        );

        return Inertia::render('marginbridge/ImportWizard', [
            'stagedBatch' => [
                'id' => (string) $batch->id,
                'batchCode' => $batch->batch_code,
                'importType' => $batch->import_type,
                'originalFilename' => $batch->original_filename,
                'mappingTemplateName' => $batch->mapping_template_name,
                'totalRows' => $batch->total_rows,
                'importedRows' => $batch->imported_rows,
                'errorRows' => $batch->error_rows,
                'duplicateSuspects' => $batch->duplicate_suspects,
                'rows' => $batch->rows->map(fn ($r) => [
                    'id' => (string) $r->id,
                    'rowNumber' => $r->row_number,
                    'status' => $r->status,
                    'rawPayload' => $r->raw_payload,
                    'normalizedPayload' => $r->normalized_payload,
                    'issues' => $r->issues ?? [],
                ])->values()->all(),
            ],
        ]);
    }

    public function commit(
        Request $request,
        ImportBatch $batch,
        CsvImportService $csvImportService,
        TenantContext $tenantContext,
        PlanLimitsService $planLimits,
    ): RedirectResponse {
        $org = $tenantContext->organization();
        abort_unless($org !== null && (int) $batch->organization_id === (int) $org->id, 404);

        if (! $planLimits->canCommitImport($org)) {
            return redirect()->route('billing.index')
                ->with('status', 'Elérted a havi importkeretedet vagy lejárt a próbaidőszak. Válassz csomagot a folytatáshoz!');
        }

        $skipDuplicates = $request->boolean('skip_duplicates', true);

        $committed = $csvImportService->commitBatch(
            batch: $batch,
            skipDuplicates: $skipDuplicates,
            userId: $request->user()?->id,
        );

        return redirect()->route('imports.index')
            ->with('status', sprintf('Import köteg (%s) véglegesítve: %d sor rögzítve.', $committed->batch_code, $committed->imported_rows));
    }
}
