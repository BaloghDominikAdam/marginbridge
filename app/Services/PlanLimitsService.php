<?php

namespace App\Services;

use App\Models\ImportBatch;
use App\Models\Organization;
use App\Models\Project;

class PlanLimitsService
{
    /**
     * Meghatározza a szervezet aktuális előfizetési csomagját és kvótáit.
     *
     * @return array<string, mixed>
     */
    public function evaluate(Organization $org): array
    {
        if ($org->is_demo) {
            return [
                'planKey' => 'scale',
                'planName' => 'Scale (Demo)',
                'status' => 'active',
                'isReadOnly' => false,
                'trialEndsAt' => null,
                'daysLeftInTrial' => null,
                'limits' => config('marginbridge_plans.plans.scale.limits'),
                'usage' => $this->calculateUsage($org),
            ];
        }

        $planKey = $this->resolvePlanKey($org);
        $isExpired = $planKey === 'expired';
        $effectiveConfigKey = $isExpired ? 'starter' : $planKey;
        $planConfig = config("marginbridge_plans.plans.{$effectiveConfigKey}");

        $daysLeft = ($planKey === 'trial' && $org->trial_ends_at !== null)
            ? max(0, (int) now()->diffInDays($org->trial_ends_at, false))
            : null;

        return [
            'planKey' => $planKey,
            'planName' => $isExpired ? 'Lejárt próbaidőszak (Csak olvasható)' : $planConfig['name'],
            'status' => $isExpired ? 'expired' : ($planKey === 'trial' ? 'trialing' : 'active'),
            'isReadOnly' => $isExpired,
            'trialEndsAt' => $org->trial_ends_at?->toIso8601String(),
            'daysLeftInTrial' => $daysLeft,
            'limits' => $planConfig['limits'],
            'usage' => $this->calculateUsage($org),
        ];
    }

    public function resolvePlanKey(Organization $org): string
    {
        $subscription = $org->subscription('default');

        if ($subscription !== null && $subscription->valid()) {
            $priceId = $subscription->stripe_price;

            foreach (['scale', 'growth', 'starter'] as $tier) {
                $cfg = config("marginbridge_plans.plans.{$tier}");
                if ($priceId !== null && in_array($priceId, [
                    $cfg['stripe_price_monthly'],
                    $cfg['stripe_price_yearly'],
                ], true)) {
                    return $tier;
                }
            }

            return 'starter';
        }

        if ($org->onGenericTrial()) {
            return 'trial';
        }

        return 'expired';
    }

    public function canCreateProject(Organization $org): bool
    {
        $eval = $this->evaluate($org);
        if ($eval['isReadOnly']) {
            return false;
        }

        $max = $eval['limits']['max_active_projects'];
        if ($max === null) {
            return true;
        }

        return $eval['usage']['activeProjects'] < $max;
    }

    public function canCommitImport(Organization $org): bool
    {
        $eval = $this->evaluate($org);
        if ($eval['isReadOnly']) {
            return false;
        }

        $max = $eval['limits']['max_monthly_imports'];
        if ($max === null) {
            return true;
        }

        return $eval['usage']['monthlyImports'] < $max;
    }

    public function canUseMultiCurrency(Organization $org): bool
    {
        $eval = $this->evaluate($org);

        return (bool) ($eval['limits']['multi_currency'] ?? false);
    }

    /**
     * @return array{activeProjects: int, monthlyImports: int, activeMembers: int}
     */
    public function calculateUsage(Organization $org): array
    {
        $activeProjects = Project::where('organization_id', $org->id)
            ->whereIn('status', ['Draft', 'Active', 'On hold'])
            ->count();

        $monthlyImports = ImportBatch::where('organization_id', $org->id)
            ->where('created_at', '>=', now()->startOfMonth())
            ->whereIn('status', ['completed', 'completed_with_warnings'])
            ->count();

        $activeMembers = $org->users()
            ->wherePivot('is_active', true)
            ->count();

        return [
            'activeProjects' => $activeProjects,
            'monthlyImports' => $monthlyImports,
            'activeMembers' => $activeMembers,
        ];
    }
}
