<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\CostEntry;
use App\Models\ImportBatch;
use App\Models\InvoiceLine;
use App\Models\MappingTemplate;
use App\Models\Project;
use App\Models\ProjectException;
use App\Models\TimeEntry;
use App\Support\TenantContext;

class WorkspacePayloadService
{
    public function __construct(
        private readonly TenantContext $tenantContext,
        private readonly ProjectFinancialCalculator $calculator,
    ) {}

    /**
     * Összeállítja az aktív szervezet teljes, szigorúan izolált PostgreSQL állapotát
     * az Inertia oldalak számára.
     *
     * @return array<string, mixed>|null
     */
    public function build(): ?array
    {
        $organization = $this->tenantContext->organization();
        if ($organization === null) {
            return null;
        }

        $projects = Project::orderBy('code')->get();
        $projectCodeById = $projects->pluck('code', 'id')->all();

        return [
            'organization' => [
                'id' => (string) $organization->id,
                'name' => $organization->name,
                'countryCode' => $organization->country_code,
                'baseCurrency' => $organization->base_currency,
                'defaultLocale' => $organization->default_locale,
                'defaultTargetMarginPercent' => (float) $organization->default_target_margin_percent,
                'isDemo' => (bool) $organization->is_demo,
            ],
            'members' => $organization->users()->get()->map(fn ($user) => [
                'id' => (string) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->pivot->role ?? 'viewer',
                'isActive' => (bool) ($user->pivot->is_active ?? true),
            ])->values()->all(),
            'projects' => $projects->map(fn (Project $p) => [
                'id' => (string) $p->id,
                'code' => $p->code,
                'name' => $p->name,
                'clientName' => $p->client_name,
                'countryCode' => $p->country_code,
                'location' => $p->location ?? '',
                'currency' => $p->currency,
                'startsAt' => $p->starts_at?->format('Y-m-d') ?? '',
                'endsAt' => $p->ends_at?->format('Y-m-d') ?? '',
                'contractValueNet' => $p->contract_value_net !== null ? (float) $p->contract_value_net : null,
                'budgetCostNet' => $p->budget_cost_net !== null ? (float) $p->budget_cost_net : null,
                'targetMarginPercent' => (float) $p->target_margin_percent,
                'status' => $p->status,
                'lastUpdatedAt' => $p->updated_at?->format('Y-m-d H:i') ?? '',
            ])->values()->all(),
            'portfolioInvoiced' => $this->calculator->summarizePortfolio('invoiced_net')->values()->all(),
            'portfolioContract' => $this->calculator->summarizePortfolio('contract_net')->values()->all(),
            'timeEntries' => TimeEntry::orderByDesc('work_date')->orderBy('id')->get()->map(fn (TimeEntry $ts) => [
                'id' => (string) $ts->id,
                'projectCode' => $ts->project_id !== null ? ($projectCodeById[$ts->project_id] ?? $ts->raw_project_code) : ($ts->raw_project_code ?: null),
                'workDate' => $ts->work_date->format('Y-m-d'),
                'workerRef' => $ts->worker_ref,
                'hours' => (float) $ts->hours,
                'approvalStatus' => $ts->approval_status,
                'billable' => (bool) $ts->billable,
                'clientRateNet' => $ts->client_rate_net !== null ? (float) $ts->client_rate_net : null,
                'internalCostRate' => $ts->internal_cost_rate !== null ? (float) $ts->internal_cost_rate : null,
                'currency' => $ts->currency,
                'invoicedLineId' => $ts->invoiced_line_id !== null ? (string) $ts->invoiced_line_id : null,
                'description' => $ts->description ?? '',
                'importBatchId' => (string) ($ts->import_batch_id ?? ''),
                'sourceRowNumber' => $ts->source_row_number ?? 0,
                'sourceReference' => $ts->external_reference ?? '',
            ])->values()->all(),
            'invoiceLines' => InvoiceLine::orderByDesc('issue_date')->orderBy('id')->get()->map(fn (InvoiceLine $inv) => [
                'id' => (string) $inv->id,
                'invoiceNumber' => $inv->invoice_number,
                'invoiceType' => $inv->invoice_type,
                'projectCode' => $inv->project_id !== null ? ($projectCodeById[$inv->project_id] ?? $inv->raw_project_code) : ($inv->raw_project_code ?: null),
                'issueDate' => $inv->issue_date->format('Y-m-d'),
                'dueDate' => $inv->due_date?->format('Y-m-d') ?? '',
                'counterparty' => $inv->counterparty,
                'amountType' => $inv->amount_type,
                'netAmount' => $inv->net_amount !== null ? (float) $inv->net_amount : null,
                'grossAmount' => $inv->gross_amount !== null ? (float) $inv->gross_amount : null,
                'currency' => $inv->currency,
                'paymentStatus' => $inv->payment_status,
                'paidAmount' => $inv->paid_amount !== null ? (float) $inv->paid_amount : null,
                'paidAt' => $inv->paid_at?->format('Y-m-d'),
                'description' => $inv->description ?? '',
                'importBatchId' => (string) ($inv->import_batch_id ?? ''),
                'sourceRowNumber' => $inv->source_row_number ?? 0,
                'sourceReference' => $inv->external_reference ?? '',
            ])->values()->all(),
            'costEntries' => CostEntry::orderByDesc('cost_date')->orderBy('id')->get()->map(fn (CostEntry $c) => [
                'id' => (string) $c->id,
                'projectCode' => $c->project_id !== null ? ($projectCodeById[$c->project_id] ?? $c->raw_project_code) : null,
                'rawProjectCode' => $c->raw_project_code,
                'costDate' => $c->cost_date->format('Y-m-d'),
                'category' => $c->category,
                'supplierRef' => $c->supplier_ref ?? '',
                'amountType' => $c->amount_type,
                'netAmount' => $c->net_amount !== null ? (float) $c->net_amount : null,
                'grossAmount' => $c->gross_amount !== null ? (float) $c->gross_amount : null,
                'currency' => $c->currency,
                'description' => $c->description ?? '',
                'importBatchId' => (string) ($c->import_batch_id ?? ''),
                'sourceRowNumber' => $c->source_row_number ?? 0,
                'sourceReference' => $c->external_reference ?? '',
            ])->values()->all(),
            'exceptions' => ProjectException::orderByRaw("CASE severity WHEN 'critical' THEN 1 WHEN 'warning' THEN 2 ELSE 3 END")
                ->orderByDesc('id')
                ->get()
                ->map(fn (ProjectException $ex) => [
                    'id' => (string) $ex->id,
                    'code' => $ex->exception_code,
                    'projectCode' => $ex->project_id !== null ? ($projectCodeById[$ex->project_id] ?? null) : null,
                    'ruleKey' => $ex->rule_key,
                    'severity' => $ex->severity,
                    'title' => $ex->title,
                    'reason' => $ex->reason,
                    'estimatedImpactNet' => $ex->estimated_impact_net !== null ? (float) $ex->estimated_impact_net : null,
                    'currency' => $ex->currency ?? $organization->base_currency,
                    'status' => $ex->status,
                    'assignedUser' => $ex->assignedUser?->name ?? 'Nincs kijelölve',
                    'importBatchId' => $ex->importBatch?->batch_code ?? '',
                    'sourceRowNumber' => $ex->source_row_number ?? 0,
                    'sourceReference' => $ex->external_reference ?? '',
                    'detectedAt' => $ex->detected_at?->format('Y-m-d H:i') ?? '',
                ])->values()->all(),
            'importBatches' => ImportBatch::orderByDesc('id')->get()->map(fn (ImportBatch $b) => [
                'id' => (string) $b->id,
                'batchCode' => $b->batch_code,
                'importType' => $b->import_type,
                'originalFilename' => $b->original_filename,
                'mappingTemplateName' => $b->mapping_template_name ?? '',
                'status' => $b->status,
                'totalRows' => $b->total_rows,
                'importedRows' => $b->imported_rows,
                'skippedRows' => $b->skipped_rows,
                'errorRows' => $b->error_rows,
                'duplicateSuspects' => $b->duplicate_suspects,
                'importedAt' => $b->imported_at?->format('Y-m-d H:i') ?? $b->created_at?->format('Y-m-d H:i') ?? '',
                'uploadedBy' => $b->uploader?->name ?? 'Rendszer',
            ])->values()->all(),
            'mappingTemplates' => MappingTemplate::orderBy('id')->get()->map(fn (MappingTemplate $tpl) => [
                'id' => (string) $tpl->id,
                'name' => $tpl->name,
                'importType' => $tpl->import_type,
                'sourceSystemHint' => $tpl->source_system_hint ?? '',
                'columnMap' => $tpl->column_map ?? [],
            ])->values()->all(),
            'recentAuditLogs' => AuditLog::orderByDesc('id')->limit(15)->get()->map(fn (AuditLog $log) => [
                'id' => (string) $log->id,
                'action' => $log->action,
                'userName' => $log->user?->name ?? 'Rendszer',
                'metadata' => $log->metadata ?? [],
                'createdAt' => $log->created_at?->format('Y-m-d H:i') ?? '',
            ])->values()->all(),
        ];
    }
}