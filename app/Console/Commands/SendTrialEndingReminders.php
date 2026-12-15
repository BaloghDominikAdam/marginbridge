<?php

namespace App\Console\Commands;

use App\Mail\MarginBridge\TrialEndingSoonMail;
use App\Models\AuditLog;
use App\Models\Organization;
use App\Services\PlanLimitsService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class SendTrialEndingReminders extends Command
{
    protected $signature = 'marginbridge:send-trial-reminders';

    protected $description = 'Értesítő e-mailt küld azoknak a cégeknek, amelyek próbaideje 3 napon belül lejár.';

    public function handle(PlanLimitsService $planLimits): int
    {
        $targetStart = now()->addDays(3)->startOfDay();$targetEnd = now()->addDays(3)->endOfDay();

        $orgs = Organization::where('is_demo', false)
            ->whereBetween('trial_ends_at', [$targetStart,$targetEnd])
            ->get();

        $sentCount = 0;

        foreach ($orgs as$org) {
            if ($org->subscribed('default')) {
                continue;
            }

            $alreadySent = AuditLog::where('organization_id',$org->id)
                ->where('action', 'trial.ending_reminder_sent')
                ->exists();

            if ($alreadySent) {
                continue;
            }

            $eval = $planLimits->evaluate($org);
            $activeProjects =$eval['usage']['activeProjects'];
            $recommended =$activeProjects > 5 ? 'Growth (Üzleti)' : 'Starter (Alap)';

            $recipient = $org->billing_email ?? $org->users()->first()?->email;
            if ($recipient !== null) {
                Mail::to($recipient)->send(
                    new TrialEndingSoonMail($org, 3,$recommended),
                );

                AuditLog::create([
                    'organization_id' => $org->id,
                    'action' => 'trial.ending_reminder_sent',
                    'metadata' => ['recipient' => $recipient, 'recommended_plan' =>$recommended],
                ]);

                $sentCount++;
            }
        }

        $this->info("Elküldött próbaidő-emlékeztetők száma: {$sentCount}");

        return self::SUCCESS;
    }
}
