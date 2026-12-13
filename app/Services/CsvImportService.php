<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\CostEntry;
use App\Models\ImportBatch;
use App\Models\ImportBatchRow;
use App\Models\InvoiceLine;
use App\Models\MappingTemplate;
use App\Models\Project;
use App\Models\TimeEntry;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class CsvImportService
{
    public function __construct(
        private readonly TenantContext $tenantContext,
        private readonly ExceptionDetectionService $exceptionService,
    ) {}

    /**
     * Elemzi és validálja a feltöltött CSV fájlt, létrehozza az ImportBatch és ImportBatchRow sorokat,
     * de még NEM írja be a végleges pénzügyi táblákba (2 lépéses előnézet + jóváhagyás).
     *
     * @param  array<string, string>|null  $customColumnMap
     */
    public function stageCsvUpload(
        UploadedFile $file,
        string $importType,
        ?MappingTemplate $template = null,
        ?array $customColumnMap = null,
        ?int $uploadedByUserId = null,
    ): ImportBatch {
        $orgId = $this->tenantContext->id();
        if ($orgId === null) {
            throw new RuntimeException('Nincs aktív szervezet kiválasztva az importhoz.');
        }

        $rawContent = file_get_contents($file->getRealPath());
        if ($rawContent === false) {
            throw new RuntimeException('A feltöltött fájl nem olvasható.');
        }

        // UTF-8 BOM eltávolítása
        $rawContent = preg_replace('/^\xEF\xBB\xBF/', '', $rawContent) ?? $rawContent;
        $fileHash = hash('sha256', $rawContent);
        $storedPath = $file->store('imports/' . $orgId, 'local');

        $lines = preg_split('/\r\n|\r|\n/', trim($rawContent)) ?: [];
        if (count($lines) < 2) {
            throw new RuntimeException('A CSV fájlnak legalább egy fejléc- és egy adatsort kell tartalmaznia.');
        }

        $delimiter = $this->detectDelimiter($lines[0]);
        $headers = array_map('trim', str_getcsv($lines[0], $delimiter));

        $columnMap = $customColumnMap ?? $template?->column_map ?? [];
        $projectsByCode = Project::pluck('id', 'code')
            ->mapWithKeys(fn ($id, $code) => [strtoupper(trim((string) $code)) => $id])
            ->all();

        $nextBatchNum = ImportBatch::where('organization_id', $orgId)->count() + 1;

        return DB::transaction(function () use (
            $orgId,
            $template,
            $uploadedByUserId,
            $nextBatchNum,
            $importType,
            $file,
            $storedPath,
            $fileHash,
            $lines,
            $delimiter,
            $headers,
            $columnMap,
            $projectsByCode,
        ) {
            $batch = ImportBatch::create([
                'organization_id' => $orgId,
                'mapping_template_id' => $template?->id,
                'uploaded_by' => $uploadedByUserId,
                'batch_code' => sprintf('IMP-%s-%03d', now()->format('Y'), $nextBatchNum),
                'import_type' => $importType,
                'original_filename' => $file->getClientOriginalName(),
                'stored_path' => $storedPath ?: null,
                'file_hash' => $fileHash,
                'mapping_template_name' => $template?->name ?? 'Egyedi leképezés',
                'status' => 'validated',
            ]);

            $totalRows = 0;
            $validOrWarningRows = 0;
            $errorRows = 0;
            $duplicateSuspects = 0;
            $seenFingerprintsInBatch = [];

            for ($i = 1; $i < count($lines); $i++) {
                if (trim($lines[$i]) === '') {
                    continue;
                }

                $totalRows++;
                $rowNumber = $i + 1;
                $cells = str_getcsv($lines[$i], $delimiter);
                $rawRow = [];

                foreach ($headers as $colIndex => $headerName) {
                    if ($headerName !== '') {
                        $rawRow[$headerName] = isset($cells[$colIndex]) ? trim($cells[$colIndex]) : null;
                    }
                }

                $mapped = $this->applyMapping($rawRow, $columnMap);
                $validation = $this->validateAndNormalizeRow($importType, $mapped, $projectsByCode);

                $fingerprint = $validation['fingerprint'];
                $isDuplicate = false;

                if ($fingerprint !== null) {
                    if (isset($seenFingerprintsInBatch[$fingerprint]) || $this->fingerprintExistsInDb($importType, $fingerprint)) {
                        $isDuplicate = true;
                        $validation['issues'][] = 'Lehetséges duplikáció (azonos üzleti kulcs már létezik).';
                    }
                    $seenFingerprintsInBatch[$fingerprint] = true;
                }

                $rowStatus = 'valid';
                if (! empty($validation['errors'])) {
                    $rowStatus = 'error';
                    $errorRows++;
                } elseif ($isDuplicate) {
                    $rowStatus = 'duplicate_suspect';
                    $duplicateSuspects++;
                    $validOrWarningRows++;
                } elseif (! empty($validation['issues'])) {
                    $rowStatus = 'warning';
                    $validOrWarningRows++;
                } else {
                    $validOrWarningRows++;
                }

                ImportBatchRow::create([
                    'organization_id' => $orgId,
                    'import_batch_id' => $batch->id,
                    'row_number' => $rowNumber,
                    'row_fingerprint' => $fingerprint,
                    'status' => $rowStatus,
                    'raw_payload' => $rawRow,
                    'normalized_payload' => $validation['normalized'],
                    'issues' => array_merge($validation['errors'], $validation['issues']),
                ]);
            }

            $batch->update([
                'total_rows' => $totalRows,
                'imported_rows' => $validOrWarningRows,
                'skipped_rows' => $errorRows,
                'error_rows' => $errorRows,
                'duplicate_suspects' => $duplicateSuspects,
            ]);

            return $batch->fresh(['rows']);
        });
    }

    /**
     * Jóváhagyja a validált köteget és beírja a tételeket a pénzügyi táblákba.
     */
    public function commitBatch(ImportBatch $batch, bool $skipDuplicates = true, ?int $userId = null): ImportBatch
    {
        return DB::transaction(function () use ($batch, $skipDuplicates, $userId) {
            $rows = $batch->rows()
                ->whereIn('status', $skipDuplicates ? ['valid', 'warning'] : ['valid', 'warning', 'duplicate_suspect'])
                ->orderBy('row_number')
                ->get();

            $importedCount = 0;
            $skippedCount = $batch->rows()->where('status', 'error')->count();

            foreach ($rows as $row) {
                $data = $row->normalized_payload ?? [];
                if (empty($data)) {
                    $skippedCount++;
                    continue;
                }

                match ($batch->import_type) {
                    'timesheets' => TimeEntry::create(array_merge($data, [
                        'organization_id' => $batch->organization_id,
                        'import_batch_id' => $batch->id,
                        'source_row_number' => $row->row_number,
                        'dedup_fingerprint' => $row->row_fingerprint,
                    ])),
                    'invoices' => InvoiceLine::create(array_merge($data, [
                        'organization_id' => $batch->organization_id,
                        'import_batch_id' => $batch->id,
                        'source_row_number' => $row->row_number,
                        'dedup_fingerprint' => $row->row_fingerprint,
                    ])),
                    'costs' => CostEntry::create(array_merge($data, [
                        'organization_id' => $batch->organization_id,
                        'import_batch_id' => $batch->id,
                        'source_row_number' => $row->row_number,
                        'dedup_fingerprint' => $row->row_fingerprint,
                    ])),
                    default => throw new RuntimeException('Ismeretlen import típus: ' . $batch->import_type),
                };

                $row->update(['status' => 'imported']);
                $importedCount++;
            }

            if ($skipDuplicates) {
                $dupCount = $batch->rows()->where('status', 'duplicate_suspect')->count();
                $skippedCount += $dupCount;
                $batch->rows()->where('status', 'duplicate_suspect')->update(['status' => 'skipped']);
            }

            $finalStatus = ($batch->error_rows > 0 || $batch->duplicate_suspects > 0 || $batch->rows()->where('status', 'warning')->exists())
                ? 'completed_with_warnings'
                : 'completed';

            $batch->update([
                'status' => $finalStatus,
                'imported_rows' => $importedCount,
                'skipped_rows' => $skippedCount,
                'imported_at' => now(),
            ]);

            AuditLog::create([
                'organization_id' => $batch->organization_id,
                'user_id' => $userId,
                'action' => 'import.confirmed',
                'entity_type' => ImportBatch::class,
                'entity_id' => $batch->id,
                'metadata' => [
                    'batch_code' => $batch->batch_code,
                    'imported_rows' => $importedCount,
                    'skipped_rows' => $skippedCount,
                ],
            ]);

            $this->exceptionService->recalculateForCurrentOrganization();

            return $batch->fresh();
        });
    }

    private function detectDelimiter(string $headerLine): string
    {
        $candidates = [';', ',', "\t"];
        $best = ';';
        $maxCount = -1;

        foreach ($candidates as $delimiter) {
            $count = substr_count($headerLine, $delimiter);
            if ($count > $maxCount) {
                $maxCount = $count;
                $best = $delimiter;
            }
        }

        return $best;
    }

    /**
     * @param  array<string, string|null>  $rawRow
     * @param  array<string, string>  $columnMap
     * @return array<string, string|null>
     */
    private function applyMapping(array $rawRow, array $columnMap): array
    {
        $result = [];

        foreach ($columnMap as $canonicalField => $sourceColumn) {
            if ($sourceColumn !== '' && array_key_exists($sourceColumn, $rawRow)) {
                $val = $rawRow[$sourceColumn];
                $result[$canonicalField] = ($val === '' || $val === null) ? null : trim($val);
            }
        }

        // Ha nincs explicit mapping, közvetlen kanonikus oszlopneveket is támogatunk
        foreach ($rawRow as $key => $val) {
            if (! array_key_exists($key, $result)) {
                $result[$key] = ($val === '' || $val === null) ? null : trim($val);
            }
        }

        return $result;
    }

    /**
     * @param  array<string, string|null>  $mapped
     * @param  array<string, int>  $projectsByCode
     * @return array{normalized: array<string, mixed>, errors: array<int, string>, issues: array<int, string>, fingerprint: string|null}
     */
    private function validateAndNormalizeRow(string $importType, array $mapped, array $projectsByCode): array
    {
        $errors = [];
        $issues = [];
        $rawProjectCode = $mapped['project_code'] ?? null;
        $projectId = null;

        if ($rawProjectCode !== null) {
            $lookup = strtoupper(trim($rawProjectCode));
            $projectId = $projectsByCode[$lookup] ?? null;
            if ($projectId === null) {
                $issues[] = sprintf('Ismeretlen projektkód (%s) – árva tételként kerül rögzítésre.', $rawProjectCode);
            }
        } else {
            $issues[] = 'Hiányzó projektkód – árva tételként kerül rögzítésre.';
        }

        $currency = strtoupper($mapped['currency'] ?? $this->tenantContext->organization()?->base_currency ?? 'HUF');

        if ($importType === 'timesheets') {
            $workDate = $this->parseDate($mapped['work_date'] ?? null);
            $workerRef = $mapped['worker_ref'] ?? null;
            $hours = $this->parseDecimal($mapped['hours'] ?? null);

            if ($workDate === null) {
                $errors[] = 'Érvénytelen vagy hiányzó dátum (work_date).';
            }
            if ($workerRef === null) {
                $errors[] = 'Hiányzó dolgozói azonosító (worker_ref).';
            }
            if ($hours === null || $hours <= 0) {
                $errors[] = 'Érvénytelen vagy 0 óraszám (hours).';
            }

            $internalCostRate = $this->parseDecimal($mapped['internal_cost_rate'] ?? null);
            if ($internalCostRate === null) {
                $issues[] = 'Hiányzó belső óraköltség (internal_cost_rate) – NULL-ként marad (nem 0).';
            }

            $clientRateNet = $this->parseDecimal($mapped['client_rate_net'] ?? null);
            $approvalStatus = strtolower($mapped['approval_status'] ?? 'approved');
            if (! in_array($approvalStatus, ['approved', 'pending', 'rejected'], true)) {
                $approvalStatus = 'approved';
            }

            $billableRaw = strtolower($mapped['billable'] ?? '1');
            $billable = ! in_array($billableRaw, ['0', 'false', 'no', 'nem'], true);

            $fingerprint = ($workDate !== null && $workerRef !== null && $hours !== null)
                ? hash('sha256', implode('|', ['ts', $rawProjectCode ?? '', $workDate, $workerRef, (string) $hours, $mapped['external_reference'] ?? '']))
                : null;

            return [
                'normalized' => [
                    'project_id' => $projectId,
                    'raw_project_code' => $rawProjectCode,
                    'external_reference' => $mapped['source_reference'] ?? $mapped['external_reference'] ?? null,
                    'work_date' => $workDate,
                    'worker_ref' => $workerRef,
                    'hours' => $hours,
                    'approval_status' => $approvalStatus,
                    'billable' => $billable,
                    'client_rate_net' => $clientRateNet,
                    'internal_cost_rate' => $internalCostRate,
                    'currency' => $currency,
                    'description' => $mapped['description'] ?? null,
                ],
                'errors' => $errors,
                'issues' => $issues,
                'fingerprint' => $fingerprint,
            ];
        }

        if ($importType === 'invoices') {
            $invoiceNumber = $mapped['invoice_number'] ?? null;
            $issueDate = $this->parseDate($mapped['issue_date'] ?? null);
            $dueDate = $this->parseDate($mapped['due_date'] ?? null);
            $counterparty = $mapped['customer_or_supplier'] ?? $mapped['counterparty'] ?? 'Ismeretlen partner';
            $netAmount = $this->parseDecimal($mapped['net_amount'] ?? null);
            $grossAmount = $this->parseDecimal($mapped['gross_amount'] ?? null);

            if ($invoiceNumber === null) {
                $errors[] = 'Hiányzó számlaszám (invoice_number).';
            }
            if ($issueDate === null) {
                $errors[] = 'Érvénytelen kiállítási dátum (issue_date).';
            }
            if ($netAmount === null && $grossAmount === null) {
                $errors[] = 'Sem nettó, sem bruttó összeg nincs megadva.';
            }

            $invoiceType = strtolower($mapped['invoice_type'] ?? 'outgoing');
            if (! in_array($invoiceType, ['outgoing', 'incoming'], true)) {
                $invoiceType = 'outgoing';
            }

            $paymentStatus = strtolower($mapped['payment_status'] ?? 'unknown');
            if (! in_array($paymentStatus, ['paid', 'partially_paid', 'unpaid', 'overdue', 'unknown'], true)) {
                $paymentStatus = 'unknown';
            }

            $paidAmount = $this->parseDecimal($mapped['paid_amount'] ?? null);
            $paidAt = $this->parseDate($mapped['paid_at'] ?? null);

            $fingerprint = ($invoiceNumber !== null && $issueDate !== null)
                ? hash('sha256', implode('|', ['inv', $invoiceType, $invoiceNumber, $issueDate, (string) ($netAmount ?? $grossAmount ?? ''), $mapped['source_reference'] ?? '']))
                : null;

            return [
                'normalized' => [
                    'project_id' => $projectId,
                    'raw_project_code' => $rawProjectCode,
                    'external_reference' => $mapped['source_reference'] ?? $mapped['external_reference'] ?? null,
                    'invoice_number' => $invoiceNumber,
                    'invoice_type' => $invoiceType,
                    'issue_date' => $issueDate,
                    'due_date' => $dueDate,
                    'counterparty' => $counterparty,
                    'amount_type' => $netAmount !== null ? 'net' : ($grossAmount !== null ? 'gross' : 'unknown'),
                    'net_amount' => $netAmount,
                    'gross_amount' => $grossAmount,
                    'currency' => $currency,
                    'payment_status' => $paymentStatus,
                    'paid_amount' => $paidAmount,
                    'paid_at' => $paidAt,
                    'description' => $mapped['description'] ?? null,
                ],
                'errors' => $errors,
                'issues' => $issues,
                'fingerprint' => $fingerprint,
            ];
        }

        // Default: costs
        $costDate = $this->parseDate($mapped['cost_date'] ?? null);
        $netAmount = $this->parseDecimal($mapped['net_amount'] ?? null);
        $grossAmount = $this->parseDecimal($mapped['gross_amount'] ?? null);

        if ($costDate === null) {
            $errors[] = 'Érvénytelen teljesítési dátum (cost_date).';
        }
        if ($netAmount === null && $grossAmount === null) {
            $errors[] = 'Hiányzó költségösszeg (net_amount / gross_amount).';
        }

        $category = strtolower($mapped['category'] ?? 'other');
        if (! in_array($category, ['labour', 'subcontractor', 'accommodation', 'travel', 'material', 'equipment', 'other'], true)) {
            $category = 'other';
        }

        $supplierRef = $mapped['supplier_ref'] ?? null;
        $fingerprint = ($costDate !== null && ($netAmount !== null || $grossAmount !== null))
            ? hash('sha256', implode('|', ['cst', $rawProjectCode ?? '', $costDate, $category, $supplierRef ?? '', (string) ($netAmount ?? $grossAmount), $mapped['source_reference'] ?? '']))
            : null;

        return [
            'normalized' => [
                'project_id' => $projectId,
                'raw_project_code' => $rawProjectCode,
                'external_reference' => $mapped['source_reference'] ?? $mapped['external_reference'] ?? null,
                'cost_date' => $costDate,
                'category' => $category,
                'supplier_ref' => $supplierRef,
                'amount_type' => $netAmount !== null ? 'net' : ($grossAmount !== null ? 'gross' : 'unknown'),
                'net_amount' => $netAmount,
                'gross_amount' => $grossAmount,
                'currency' => $currency,
                'description' => $mapped['description'] ?? null,
            ],
            'errors' => $errors,
            'issues' => $issues,
            'fingerprint' => $fingerprint,
        ];
    }

    private function fingerprintExistsInDb(string $importType, string $fingerprint): bool
    {
        return match ($importType) {
            'timesheets' => TimeEntry::where('dedup_fingerprint', $fingerprint)->exists(),
            'invoices' => InvoiceLine::where('dedup_fingerprint', $fingerprint)->exists(),
            'costs' => CostEntry::where('dedup_fingerprint', $fingerprint)->exists(),
            default => false,
        };
    }

    private function parseDecimal(?string $value): ?float
    {
        if ($value === null) {
            return null;
        }

        $cleaned = preg_replace('/[^\d,.\-]/', '', $value);
        if ($cleaned === null || $cleaned === '' || $cleaned === '-') {
            return null;
        }

        // Európai tizedesvessző kezelése (pl. 1250,50 -> 1250.50)
        if (str_contains($cleaned, ',') && str_contains($cleaned, '.')) {
            $cleaned = str_replace('.', '', $cleaned);
            $cleaned = str_replace(',', '.', $cleaned);
        } elseif (str_contains($cleaned, ',')) {
            $cleaned = str_replace(',', '.', $cleaned);
        }

        return is_numeric($cleaned) ? round((float) $cleaned, 2) : null;
    }

    private function parseDate(?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        $normalized = str_replace('.', '-', trim($value));
        $normalized = rtrim($normalized, '-');

        try {
            return Carbon::parse($normalized)->format('Y-m-d');
        } catch (\Throwable) {
            return null;
        }
    }
}