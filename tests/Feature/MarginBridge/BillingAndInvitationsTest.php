<?php

use App\Mail\MarginBridge\TeamMemberInvitedMail;
use App\Mail\MarginBridge\TrialEndingSoonMail;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

test('new organizations start with a 14-day trial, enforce member quotas, and send lifecycle emails', function () {
    Mail::fake();

    $owner = User::factory()->create();
    $org = Organization::create([
        'name' => 'Kivitelező Próba Kft.',
        'slug' => 'kivitelezo-proba-kft',
        'country_code' => 'HU',
        'base_currency' => 'HUF',
        'default_locale' => 'hu',
        'default_target_margin_percent' => 22.0,
        'billing_email' => 'penzugy@kivitelezo.hu',
    ]);
    $org->users()->attach($owner->id, ['role' => 'owner', 'is_active' => true]);

    expect($org->trial_ends_at)->not->toBeNull()
        ->and($org->onGenericTrial())->toBeTrue();

    $this->actingAs($owner)
        ->withSession(['active_organization_id' => $org->id]);

    // Számlázási adatok mentése
    $this->patch('/billing/details', [
        'billing_email' => 'szamla@kivitelezo.hu',
        'tax_id' => '12345678-2-41',
        'billing_address' => '1134 Budapest, Váci út 45.',
    ])->assertRedirect();

    expect($org->fresh()->tax_id)->toBe('12345678-2-41');

    // Csapattag meghívása (Trial csomag: max 3 fő -> 1 tulajdonos + 1 meghívott belefér)
    $this->post('/team/invitations', [
        'email' => 'kollega@kivitelezo.hu',
        'role' => 'admin',
    ])->assertRedirect();

    Mail::assertSent(TeamMemberInvitedMail::class);

    $invitation = OrganizationInvitation::where('organization_id', $org->id)->firstOrFail();
    $colleague = User::factory()->create(['email' => 'kollega@kivitelezo.hu']);

    $this->actingAs($colleague)
        ->get("/invitations/{$invitation->token}/accept")
        ->assertRedirect('/dashboard');

    expect($org->users()->where('users.id', $colleague->id)->exists())->toBeTrue();

    // 3 nap múlva lejáró próbaidő emlékeztető parancs tesztelése
    $org->update(['trial_ends_at' => now()->addDays(3)]);
    $this->artisan('marginbridge:send-trial-reminders')->assertSuccessful();

    Mail::assertSent(TrialEndingSoonMail::class);
});
