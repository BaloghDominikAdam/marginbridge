<?php

namespace App\Services;

use App\Models\CostEntry;
use App\Models\InvoiceLine;
use App\Models\Project;
use App\Models\ProjectException;
use App\Models\TimeEntry;
use App\Support\TenantContext;
use Illuminate\Support\Carbon;

class ExceptionDetectionService
{
    public function __construct(
        private readonly ProjectFinancialCalculator $calculator,
        private readonly TenantContext $tenantContext,
    ) {}

    /**
     * Újraértékeli az összes operatív szabályt az aktív szervezet adatain,
     * és létrehozza / frissíti az eltéréseket duplikáció nélkül.
     */
    public function recalculateForCurrentOrganization(): int
    {
        $orgId = $this->tenantContext->id();
        if ($orgId === null) {
            return 0;
        }

        $detectedCount = 0;

        // 1. Számlázatlan jóváhagyott munkaórák (unbilled_approved_hours)
        $unbilledEntries = TimeEntry::where('approval_status', 'approved')
            ->where('billable', true)
            ->whereNull('invoiced_line_id')
            ->get();

        foreach ($unbilledEntries as $ts) {
            $impact = $ts->client_rate_net !== null
                ? round((float) $ts->hours * (float) $ts->client_rate_net, 2)
                : null;

            $this->upsertException(
                organizationId: $orgId,
                dedupKey: 'unbilled_time:' . $ts->id,
                projectId: $ts->project_id,
                importBatchId: $ts->import_batch_id,
                ruleKey: 'unbilled_approved_hours',
                severity: (float) $ts->hours >= 80 ? 'critical' : 'warning',
                title: sprintf('%s jóváhagyott munkaóra nincs számlához rendelve', rtrim(rtrim(number_format((float) $ts->hours, 2, '.', ''), '0'), '.')),
                reason: sprintf('%s jóváhagyott, számlázható órái (%s) még nem szerepelnek kimenő számlán.', $ts->worker_ref, $ts->work_date->format('Y-m-d')),
                estimatedImpactNet: $impact,
                currency: $ts->currency,
                sourceRowNumber: $ts->source_row_number,
                externalReference: $ts->external_reference,
            );
            $detectedCount++;
        }

        // 2. Projekthez nem rendelt / árva költségek (unassigned_cost)
        $orphanCosts = CostEntry::whereNull('project_id')->get();
        foreach ($orphanCosts as $cost) {
            $rawCode = $cost->raw_project_code ?: 'ÜRES';
            $this->upsertException(
                organizationId: $orgId,
                dedupKey: 'unassigned_cost:' . $cost->id,
                projectId: null,
                importBatchId: $cost->import_batch_id,
                ruleKey: 'unassigned_cost',
                severity: 'critical',
                title: sprintf('Projekthez nem rendelt költségtétel (%s)', $rawCode),
                reason: sprintf('A forrásfájlban szereplő "%s" projektkód nem található a projektek között.', $rawCode),
                estimatedImpactNet: $cost->net_amount !== null ? (float) $cost->net_amount : null,
                currency: $cost->currency,
                sourceRowNumber: $cost->source_row_number,
                externalReference: $cost->external_reference,
            );
            $detectedCount++;
        }

        // 3. Hiányzó belső óraköltség (missing_cost_rate)
        $missingRateEntries = TimeEntry::where('approval_status', 'approved')
            ->whereNull('internal_cost_rate')
            ->get();

        foreach ($missingRateEntries as $ts) {
            $this->upsertException(
                organizationId: $orgId,
                dedupKey: 'missing_cost_rate:' . $ts->id,
                projectId: $ts->project_id,
                importBatchId: $ts->import_batch_id,
                ruleKey: 'missing_cost_rate',
                severity: 'warning',
                title: sprintf('Hiányzó belső óraköltség (%s óra)', rtrim(rtrim(number_format((float) $ts->hours, 2, '.', ''), '0'), '.')),
                reason: sprintf('%s munkaóráinál üres az internal_cost_rate mező (nem nullának számolva).', $ts->worker_ref),
                estimatedImpactNet: null,
                currency: $ts->currency,
                sourceRowNumber: $ts->source_row_number,
                externalReference: $ts->external_reference,
            );
            $detectedCount++;
        }

        // 4. Lejárt kimenő számlák (overdue_invoice)
        $overdueInvoices = InvoiceLine::where('invoice_type', 'outgoing')
            ->whereIn('payment_status', ['unpaid', 'partially_paid', 'overdue'])
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<', Carbon::today())
            ->get();

        foreach ($overdueInvoices as $inv) {
            $openAmount = $inv->net_amount !== null
                ? max(0.0, round((float) $inv->net_amount - (float) ($inv->paid_amount ?? 0), 2))
                : null;

            $this->upsertException(
                organizationId: $orgId,
                dedupKey: 'overdue_invoice:' . $inv->id,
                projectId: $inv->project_id,
                importBatchId: $inv->import_batch_id,
                ruleKey: 'overdue_invoice',
                severity: 'critical',
                title: sprintf('Lejárt kimenő számla: %s', $inv->invoice_number),
                reason: sprintf('Fizetési határidő (%s) lejárt, a tétel még nincs teljesen kiegyenlítve.', $inv->due_date->format('Y-m-d')),
                estimatedImpactNet: $openAmount,
                currency: $inv->currency,
                sourceRowNumber: $inv->source_row_number,
                externalReference: $inv->external_reference,
            );
            $detectedCount++;
        }

        // 5. Célárrés alatti projektek és költségkeret-túllépés (low_margin, budget_exceeded)
        $projects = Project::where('status', 'Active')->get();
        foreach ($projects as $project) {
            $summary = $this->calculator->summarizeProject($project, 'invoiced_net');

            if ($summary['isBelowTargetMargin'] && $summary['marginPercent'] !== null) {
                $this->upsertException(
                    organizationId: $orgId,
                    dedupKey: 'low_margin:' . $project->id,
                    projectId: $project->id,
                    importBatchId: null,
                    ruleKey: 'low_margin',
                    severity: 'warning',
                    title: sprintf('Projektárrés a %.0f%%-os célküszöb alatt (jelenleg %.1f%%)', (float) $project->target_margin_percent, $summary['marginPercent']),
                    reason: sprintf('A számlázott árbevételre vetített ismert költségek miatt a fedezet elmarad a tervezett %.1f%%-tól.', (float) $project->target_margin_percent),
                    estimatedImpactNet: $summary['marginNet'],
                    currency: $project->currency,
                    sourceRowNumber: null,
                    externalReference: $project->code,
                );
                $detectedCount++;
            }

            if ($project->budget_cost_net !== null && $summary['totalKnownCostNet'] > (float) $project->budget_cost_net) {
                $overrun = round($summary['totalKnownCostNet'] - (float) $project->budget_cost_net, 2);
                $this->upsertException(
                    organizationId: $orgId,
                    dedupKey: 'budget_exceeded:' . $project->id,
                    projectId: $project->id,
                    importBatchId: null,
                    ruleKey: 'budget_exceeded',
                    severity: 'critical',
                    title: sprintf('Költségkeret túllépve (%s)', $project->code),
                    reason: sprintf('Az ismert projektköltségek meghaladták a tervezett költségkeretet.'),
                    estimatedImpactNet: $overrun,
                    currency: $project->currency,
                    sourceRowNumber: null,
                    externalReference: $project->code,
                );
                $detectedCount++;
            }
        }

        return $detectedCount;
    }

    private function upsertException(
        int $organizationId,
        string $dedupKey,
        ?int $projectId,
        ?int $importBatchId,
        string $ruleKey,
        string $severity,
        string $title,
        string $reason,
        ?float $estimatedImpactNet,
        ?string $currency,
        ?int $sourceRowNumber,
        ?string $externalReference,
    ): void {
        $existing = ProjectException::where('organization_id', $organizationId)
            ->where('dedup_key', $dedupKey)
            ->first();

        if ($existing !== null) {
            if ($existing->status !== 'resolved' && $existing->status !== 'ignored') {
                $existing->update([
                    'severity' => $severity,
                    'title' => $title,
                    'reason' => $reason,
                    'estimated_impact_net' => $estimatedImpactNet,
                    'currency' => $currency,
                ]);
            }

            return;
        }

        $nextNumber = ProjectException::where('organization_id', $organizationId)->count() + 1;

        ProjectException::create([
            'organization_id' => $organizationId,
            'project_id' => $projectId,
            'import_batch_id' => $importBatchId,
            'exception_code' => sprintf('EXC-%03d', $nextNumber),
            'rule_key' => $ruleKey,
            'severity' => $severity,
            'title' => $title,
            'reason' => $reason,
            'estimated_impact_net' => $estimatedImpactNet,
            'currency' => $currency,
            'status' => 'open',
            'source_row_number' => $sourceRowNumber,
            'external_reference' => $externalReference,
            'dedup_key' => $dedupKey,
            'detected_at' => now(),
        ]);
    }
}