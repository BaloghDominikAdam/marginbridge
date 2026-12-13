<?php

namespace App\Services;

use App\Models\CostEntry;
use App\Models\InvoiceLine;
use App\Models\Project;
use App\Models\ProjectException;
use App\Models\TimeEntry;
use Illuminate\Support\Collection;

class ProjectFinancialCalculator
{
    /**
     * Kiszámítja egyetlen projekt teljes pénzügyi összesítőjét.
     * - SOHA nem konvertál devizák között.
     * - A NULL (hiányzó) internal_cost_rate SOHA nem 0, hanem külön jelölt hiányosság.
     * - A számlázatlan jóváhagyott órák becsült nettó értéke elkülönül a kiállított számláktól.
     *
     * @return array<string, mixed>
     */
    public function summarizeProject(Project $project, string $revenueBaseType = 'invoiced_net'): array
    {
        $outgoingInvoices = InvoiceLine::where('project_id', $project->id)
            ->where('invoice_type', 'outgoing')
            ->get();

        $invoicedNet = round((float) $outgoingInvoices->sum(fn (InvoiceLine $inv) => (float) ($inv->net_amount ?? 0)), 2);

        $hasUnknownPaymentData = $outgoingInvoices->contains(
            fn (InvoiceLine $inv) => $inv->payment_status === 'unknown' || $inv->paid_amount === null
        );

        $paidAmount = round((float) $outgoingInvoices->sum(fn (InvoiceLine $inv) => (float) ($inv->paid_amount ?? 0)), 2);

        $approvedTime = TimeEntry::where('project_id', $project->id)
            ->where('approval_status', 'approved')
            ->get();

        $approvedHoursTotal = round((float) $approvedTime->sum(fn (TimeEntry $ts) => (float) $ts->hours), 2);

        $unbilledApproved = $approvedTime->filter(
            fn (TimeEntry $ts) => $ts->billable && $ts->invoiced_line_id === null
        );

        $unbilledApprovedHours = round((float) $unbilledApproved->sum(fn (TimeEntry $ts) => (float) $ts->hours), 2);

        $hasMissingClientRateForUnbilled = false;
        $unbilledEstimatedNet = 0.0;

        foreach ($unbilledApproved as $ts) {
            if ($ts->client_rate_net === null) {
                $hasMissingClientRateForUnbilled = true;
                continue;
            }
            $unbilledEstimatedNet += (float) $ts->hours * (float) $ts->client_rate_net;
        }
        $unbilledEstimatedNet = round($unbilledEstimatedNet, 2);

        $hoursWithMissingCostRate = 0.0;
        $knownLabourCostNet = 0.0;

        foreach ($approvedTime as $ts) {
            if ($ts->internal_cost_rate === null) {
                $hoursWithMissingCostRate += (float) $ts->hours;
                continue;
            }
            $knownLabourCostNet += (float) $ts->hours * (float) $ts->internal_cost_rate;
        }
        $hoursWithMissingCostRate = round($hoursWithMissingCostRate, 2);
        $knownLabourCostNet = round($knownLabourCostNet, 2);

        $projectCosts = CostEntry::where('project_id', $project->id)->get();

        $subcontractorCostNet = round((float) $projectCosts
            ->where('category', 'subcontractor')
            ->sum(fn (CostEntry $c) => (float) ($c->net_amount ?? 0)), 2);

        $otherDirectCostNet = round((float) $projectCosts
            ->filter(fn (CostEntry $c) => ! in_array($c->category, ['subcontractor', 'labour'], true))
            ->sum(fn (CostEntry $c) => (float) ($c->net_amount ?? 0)), 2);

        $hasMissingDirectCostAmount = $projectCosts->contains(fn (CostEntry $c) => $c->net_amount === null);
        $totalKnownCostNet = round($knownLabourCostNet + $subcontractorCostNet + $otherDirectCostNet, 2);
        $hasIncompleteCostData = $hoursWithMissingCostRate > 0 || $hasMissingDirectCostAmount;

        $revenueBaseNet = $revenueBaseType === 'contract_net'
            ? ($project->contract_value_net !== null ? (float) $project->contract_value_net : null)
            : $invoicedNet;

        $marginNet = null;
        $marginPercent = null;

        if ($revenueBaseNet !== null && $revenueBaseNet > 0) {
            $marginNet = round($revenueBaseNet - $totalKnownCostNet, 2);
            $marginPercent = round(($marginNet / $revenueBaseNet) * 100, 1);
        }

        $targetMargin = (float) $project->target_margin_percent;
        $isBelowTargetMargin = $marginPercent !== null && $marginPercent < $targetMargin;

        $openExceptionsCount = ProjectException::where('project_id', $project->id)
            ->whereIn('status', ['open', 'acknowledged'])
            ->count();

        return [
            'project' => [
                'id' => (string) $project->id,
                'code' => $project->code,
                'name' => $project->name,
                'clientName' => $project->client_name,
                'countryCode' => $project->country_code,
                'location' => $project->location ?? '',
                'currency' => $project->currency,
                'startsAt' => $project->starts_at?->format('Y-m-d') ?? '',
                'endsAt' => $project->ends_at?->format('Y-m-d') ?? '',
                'contractValueNet' => $project->contract_value_net !== null ? (float) $project->contract_value_net : null,
                'budgetCostNet' => $project->budget_cost_net !== null ? (float) $project->budget_cost_net : null,
                'targetMarginPercent' => $targetMargin,
                'status' => $project->status,
                'lastUpdatedAt' => $project->updated_at?->format('Y-m-d H:i') ?? '',
            ],
            'invoicedNet' => $invoicedNet,
            'paidAmount' => $paidAmount,
            'hasUnknownPaymentData' => $hasUnknownPaymentData,
            'approvedHoursTotal' => $approvedHoursTotal,
            'unbilledApprovedHours' => $unbilledApprovedHours,
            'unbilledEstimatedNet' => $unbilledEstimatedNet,
            'hasMissingClientRateForUnbilled' => $hasMissingClientRateForUnbilled,
            'knownLabourCostNet' => $knownLabourCostNet,
            'hoursWithMissingCostRate' => $hoursWithMissingCostRate,
            'subcontractorCostNet' => $subcontractorCostNet,
            'otherDirectCostNet' => $otherDirectCostNet,
            'totalKnownCostNet' => $totalKnownCostNet,
            'hasIncompleteCostData' => $hasIncompleteCostData,
            'revenueBaseType' => $revenueBaseType,
            'revenueBaseNet' => $revenueBaseNet,
            'marginNet' => $marginNet,
            'marginPercent' => $marginPercent,
            'isBelowTargetMargin' => $isBelowTargetMargin,
            'openExceptionsCount' => $openExceptionsCount,
        ];
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    public function summarizePortfolio(string $revenueBaseType = 'invoiced_net'): Collection
    {
        return Project::orderBy('code')
            ->get()
            ->map(fn (Project $project) => $this->summarizeProject($project, $revenueBaseType));
    }
}