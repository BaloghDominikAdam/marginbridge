<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Services\PlanLimitsService;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class BillingController extends Controller
{
    public function index(
        Request $request,
        TenantContext $tenantContext,
        PlanLimitsService $planLimits,
    ): Response {
        $org = $tenantContext->organization();
        abort_if($org === null, 404);

        $plans = collect(config('marginbridge_plans.plans'))
            ->only(['starter', 'growth', 'scale'])
            ->map(fn (array $cfg, string $key) => [
                'key' => $key,
                'name' => $cfg['name'],
                'monthlyPriceHuf' => $cfg['monthly_price_huf'],
                'yearlyPriceHuf' => $cfg['yearly_price_huf'],
                'stripeConfigured' => ! empty($cfg['stripe_price_monthly']) || ! empty($cfg['stripe_price_yearly']),
                'limits' => $cfg['limits'],
            ])
            ->values()
            ->all();

        return Inertia::render('marginbridge/BillingIndex', [
            'subscriptionState' => $planLimits->evaluate($org),
            'plans' => $plans,
            'billingProfile' => [
                'billingEmail' => $org->billing_email ?? $request->user()?->email ?? '',
                'taxId' => $org->tax_id ?? '',
                'billingAddress' => $org->billing_address ?? '',
                'hasStripeCustomer' => $org->hasStripeId(),
                'pmLastFour' => $org->pm_last_four,
            ],
        ]);
    }

    public function updateDetails(
        Request $request,
        TenantContext $tenantContext,
    ): RedirectResponse {
        $org = $tenantContext->organization();
        abort_if($org === null, 404);

        $validated = $request->validate([
            'billing_email' => ['required', 'email', 'max:255'],
            'tax_id' => ['nullable', 'string', 'max:64'],
            'billing_address' => ['nullable', 'string', 'max:255'],
        ]);

        $org->update($validated);

        AuditLog::create([
            'organization_id' => $org->id,
            'user_id' => $request->user()?->id,
            'action' => 'billing.details_updated',
            'metadata' => ['billing_email' => $org->billing_email, 'tax_id' => $org->tax_id],
            'ip_address' => $request->ip(),
        ]);

        return back()->with('status', 'Számlázási adatok elmentve.');
    }

    public function checkout(
        Request $request,
        TenantContext $tenantContext,
    ): SymfonyResponse|RedirectResponse {
        $org = $tenantContext->organization();
        abort_if($org === null, 404);

        $validated = $request->validate([
            'plan' => ['required', 'string', Rule::in(['starter', 'growth', 'scale'])],
            'interval' => ['required', 'string', Rule::in(['monthly', 'yearly'])],
        ]);

        $priceKey = $validated['interval'] === 'yearly' ? 'stripe_price_yearly' : 'stripe_price_monthly';
        $priceId = config("marginbridge_plans.plans.{$validated['plan']}.{$priceKey}");

        if (empty($priceId) || empty(config('cashier.secret'))) {
            return back()->with('status', 'A Stripe API kulcsok és Price ID-k az .env fájl beállítása után aktiválódnak.');
        }

        if ($org->subscribed('default')) {
            $org->subscription('default')->swap($priceId);

            return back()->with('status', 'Előfizetési csomag sikeresen módosítva.');
        }

        $checkout = $org->newSubscription('default', $priceId)
            ->allowPromotionCodes()
            ->checkout([
                'success_url' => route('billing.index', ['checkout' => 'success']),
                'cancel_url' => route('billing.index', ['checkout' => 'canceled']),
                'customer_email' => $org->billing_email ?? $request->user()?->email,
            ]);

        return Inertia::location($checkout->url);
    }

    public function portal(
        TenantContext $tenantContext,
    ): SymfonyResponse|RedirectResponse {
        $org = $tenantContext->organization();
        abort_if($org === null, 404);

        if (! $org->hasStripeId() || empty(config('cashier.secret'))) {
            return back()->with('status', 'Még nincs aktív Stripe ügyfélfiók ehhez a szervezethez.');
        }

        return Inertia::location($org->billingPortalUrl(route('billing.index')));
    }
}
