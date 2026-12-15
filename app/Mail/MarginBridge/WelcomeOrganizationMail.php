<?php

namespace App\Mail\MarginBridge;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeOrganizationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Organization $organization,
        public readonly string $recipientName,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Üdvözlünk a MarginBridge-ben – Így lásd át 5 perc alatt a projektek valós árrését',
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: sprintf(
                '<h2>Szia %s!</h2><p>Sikeresen létrehoztad a(z) <strong>%s</strong> munkaterületet a MarginBridge-ben. A 14 napos díjmentes próbaidőszakod elindult.</p><ol><li>Vedd fel az első projektedet a <strong>Projektek</strong> menüben.</li><li>Töltsd fel a munkaidő-, számla- vagy költségfájlt (CSV / .xlsx) az <strong>Import Varázslóval</strong>.</li><li>Ellenőrizd az automatikusan kiszűrt árrés-eltéréseket a <strong>Kivételek</strong> oldalon.</li></ol><p><a href="%s">Ugrás a MarginBridge vezérlőpultra →</a></p>',
                e($this->recipientName),
                e($this->organization->name),
                e(url('/dashboard')),
            ),
        );
    }
}
