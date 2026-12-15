<?php

namespace App\Http\Middleware;

use App\Services\WorkspacePayloadService;
use App\Support\TenantContext;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'workspace' => fn () => $request->user() !== null
                ? app(WorkspacePayloadService::class)->build()
                : null,
            'availableOrganizations' => fn () => $this->resolveAvailableOrganizations($request),
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function resolveAvailableOrganizations(Request $request): array
    {
        $user = $request->user();
        if ($user === null) {
            return [];
        }

        $activeId = app(TenantContext::class)->id();

        return $user->organizations()
            ->wherePivot('is_active', true)
            ->orderBy('organizations.name')
            ->get()
            ->map(fn ($org) => [
                'id' => $org->id,
                'name' => $org->name,
                'slug' => $org->slug,
                'countryCode' => $org->country_code,
                'baseCurrency' => $org->base_currency,
                'isDemo' => (bool) $org->is_demo,
                'role' => $org->pivot->role ?? 'member',
                'isCurrent' => (int) $org->id === (int) $activeId,
            ])
            ->values()
            ->all();
    }
}
