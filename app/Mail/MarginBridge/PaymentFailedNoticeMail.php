<?php

namespace App\Mail\MarginBridge;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentFailedNoticeMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly Organization $organization,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Fizetési hiba a MarginBridge előfizetésednél – Teendő szükséges',
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: sprintf(
                '<h2>Sikertelen kártyás terhelés (%s)</h2><p>A(z) <strong>%s</strong> munkaterület előfizetési díjának terhelése sikertelen volt. A Stripe automatikusan újra megpróbálja a terhelést, de kérjük, ellenőrizd a kártyaadataidat, hogy elkerüld a fiók csak olvasható módba váltását.</p><p><a href="%s">Bankkártya adatok frissítése →</a></p>',
                e($this->organization->name),
                e($this->organization->name),
                e(url('/billing')),
            ),
        );
    }
}
