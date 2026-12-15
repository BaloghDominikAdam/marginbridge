<?php

namespace App\Mail\MarginBridge;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SubscriptionActivatedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Organization $organization,
        public readonly string $planName,
        public readonly string $billingInterval,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: sprintf('Sikeres előfizetés: MarginBridge %s csomag aktiválva', $this->planName),
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: sprintf(
                '<h2>Köszönjük az előfizetésed!</h2><p>A(z) <strong>%s</strong> munkaterület <strong>%s (%s)</strong> csomagja sikeresen aktiválódott.</p><p>A számláidat és a bankkártya-beállításaidat bármikor elérheted az <a href="%s">Előfizetés &amp; Számlázás</a> oldalon.</p>',
                e($this->organization->name),
                e($this->planName),
                e($this->billingInterval),
                e(url('/billing')),
            ),
        );
    }
}
