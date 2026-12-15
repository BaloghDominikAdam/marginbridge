<?php

namespace App\Http\Controllers;

use App\Mail\MarginBridge\PaymentFailedNoticeMail;
use App\Mail\MarginBridge\SubscriptionActivatedMail;
use App\Models\AuditLog;
use App\Models\Organization;
use App\Services\PlanLimitsService;
use Illuminate\Support\Facades\Mail;
use Laravel\Cashier\Http\Controllers\WebhookController as CashierWebhookController;
use Symfony\Component\HttpFoundation\Response;

class StripeWebhookController extends CashierWebhookController
{
    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleCustomerSubscriptionCreated(array $payload): Response
    {
        $response = parent::handleCustomerSubscriptionCreated($payload);

        $stripeCustomerId =$payload['data']['object']['customer'] ?? null;
        if (is_string($stripeCustomerId)) {
            $org = Organization::where('stripe_id',$stripeCustomerId)->first();
            if ($org !== null) {
                $eval = app(PlanLimitsService::class)->evaluate($org);
                $interval = ($payload['data']['object']['items']['data'][0]['plan']['interval'] ?? 'month') === 'year'
                    ? 'Éves előfizetés'
                    : 'Havi előfizetés';

                AuditLog::create([
                    'organization_id' => $org->id,
                    'action' => 'subscription.activated',
                    'metadata' => ['plan' => $eval['planKey'], 'interval' =>$interval],
                ]);

                $recipient = $org->billing_email ?? $org->users()->first()?->email;
                if ($recipient !== null) {
                    Mail::to($recipient)->send(
                        new SubscriptionActivatedMail($org, $eval['planName'],$interval),
                    );
                }
            }
        }

        return $response;
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    protected function handleInvoicePaymentFailed(array $payload): Response
    {
        $stripeCustomerId =$payload['data']['object']['customer'] ?? null;
        if (is_string($stripeCustomerId)) {
            $org = Organization::where('stripe_id',$stripeCustomerId)->first();
            if ($org !== null) {
                AuditLog::create([
                    'organization_id' => $org->id,
                    'action' => 'subscription.payment_failed',
                    'metadata' => ['invoice_id' => $payload['data']['object']['id'] ?? null],
                ]);

                $recipient = $org->billing_email ?? $org->users()->first()?->email;
                if ($recipient !== null) {
                    Mail::to($recipient)->send(new PaymentFailedNoticeMail($org));
                }
            }
        }

        return $this->successMethod();
    }
}
