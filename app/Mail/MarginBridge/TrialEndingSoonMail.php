<?php

namespace App\Mail\MarginBridge;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TrialEndingSoonMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Organization $organization,
        public readonly int $daysLeft,
        public readonly string $recommendedPlanName,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: sprintf('%d nap múlva lejár a MarginBridge próbaidőd – Válassz csomagot', $this->daysLeft),
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: sprintf(
                '<h2>Hamarosan lejár a próbaidőszakod (%s)</h2><p>A(z) <strong>%s</strong> munkaterület 14 napos próbaidőszaka <strong>%d nap múlva</strong> lejár.</p><p>A jelenlegi projekt- és importforgalmad alapján az ajánlott csomagod: <strong>%s</strong>. Előfizetés nélkül a fiók csak olvasható módba vált, egyetlen adatod sem vész el.</p><p><a href="%s">Csomag kiválasztása és számlázási adatok megadása →</a></p>',
                e($this->organization->name),
                e($this->organization->name),
                $this->daysLeft,
                e($this->recommendedPlanName),
                e(url('/billing')),
            ),
        );
    }
}
