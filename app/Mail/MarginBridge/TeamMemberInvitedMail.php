<?php

namespace App\Mail\MarginBridge;

use App\Models\OrganizationInvitation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TeamMemberInvitedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly OrganizationInvitation $invitation,
        public readonly string $inviterName,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: sprintf('%s meghívott a(z) %s MarginBridge munkaterületére', $this->inviterName, $this->invitation->organization->name),
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: sprintf(
                '<h2>Meghívó a MarginBridge munkaterületre</h2><p><strong>%s</strong> meghívott a(z) <strong>%s</strong> cég pénzügyi projektkövető rendszerébe (<strong>%s</strong> szerepkörrel).</p><p>A meghívó 7 napig érvényes. Kattints az alábbi linkre a csatlakozáshoz:</p><p><a href="%s">Meghívó elfogadása és belépés →</a></p>',
                e($this->inviterName),
                e($this->invitation->organization->name),
                e($this->invitation->role),
                e(url("/invitations/{$this->invitation->token}/accept")),
            ),
        );
    }
}
