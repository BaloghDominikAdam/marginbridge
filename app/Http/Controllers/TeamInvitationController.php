<?php

namespace App\Http\Controllers;

use App\Mail\MarginBridge\TeamMemberInvitedMail;
use App\Models\AuditLog;
use App\Models\OrganizationInvitation;
use App\Services\PlanLimitsService;
use App\Support\TenantContext;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class TeamInvitationController extends Controller
{
    public function store(
        Request $request,
        TenantContext $tenantContext,
        PlanLimitsService $planLimits,
    ): RedirectResponse {
        $org = $tenantContext->organization();
        abort_if($org === null, 404);

        $eval = $planLimits->evaluate($org);
        $maxMembers = $eval['limits']['max_members'];
        $pendingCount = OrganizationInvitation::where('organization_id', $org->id)
            ->whereNull('accepted_at')
            ->where('expires_at', '>', now())
            ->count();

        if ($eval['isReadOnly'] || ($maxMembers !== null && ($eval['usage']['activeMembers'] + $pendingCount) >= $maxMembers)) {
            return redirect()->route('billing.index')
                ->with('status', 'Elérted a csomagodhoz tartozó maximális csapattag-létszámot. Válts magasabb csomagra új felhasználók meghívásához!');
        }

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'role' => ['required', 'string', Rule::in(['admin', 'member'])],
        ]);

        $email = strtolower(trim($validated['email']));

        if ($org->users()->where('users.email', $email)->exists()) {
            return back()->with('status', 'Ez az e-mail cím már tagja a szervezetnek.');
        }

        $invitation = OrganizationInvitation::create([
            'organization_id' => $org->id,
            'invited_by' => $request->user()?->id,
            'email' => $email,
            'role' => $validated['role'],
            'token' => Str::random(48),
            'expires_at' => now()->addDays(7),
        ]);

        Mail::to($email)->send(
            new TeamMemberInvitedMail($invitation, $request->user()?->name ?? 'Adminisztrátor'),
        );

        AuditLog::create([
            'organization_id' => $org->id,
            'user_id' => $request->user()?->id,
            'action' => 'team.member_invited',
            'metadata' => ['email' => $email, 'role' => $validated['role']],
            'ip_address' => $request->ip(),
        ]);

        return back()->with('status', sprintf('Meghívó elküldve a(z) %s címre.', $email));
    }

    public function accept(Request $request, string $token): RedirectResponse
    {
        $invitation = OrganizationInvitation::where('token', $token)
            ->whereNull('accepted_at')
            ->where('expires_at', '>', now())
            ->firstOrFail();

        $user = $request->user();
        if ($user === null) {
            return redirect()->route('login');
        }

        $org = $invitation->organization;
        if (! $org->users()->where('users.id', $user->id)->exists()) {
            $org->users()->attach($user->id, [
                'role' => $invitation->role,
                'is_active' => true,
            ]);
        }

        $invitation->update(['accepted_at' => now()]);
        $request->session()->put('active_organization_id', $org->id);

        AuditLog::create([
            'organization_id' => $org->id,
            'user_id' => $user->id,
            'action' => 'team.invitation_accepted',
            'metadata' => ['email' => $user->email, 'role' => $invitation->role],
            'ip_address' => $request->ip(),
        ]);

        return redirect()->route('dashboard')
            ->with('status', sprintf('Sikeresen csatlakoztál a(z) %s munkaterülethez!', $org->name));
    }
}
