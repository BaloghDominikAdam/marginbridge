<?php

namespace App\Http\Middleware;

use App\Models\Organization;
use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveActiveOrganization
{
    public function __construct(
        private readonly TenantContext $tenantContext,
    ) {}

    public function handle(Request $request, Closure $next): Response
    {
        $organization = null;
        $user = $request->user();

        if ($user !== null) {
            $requestedOrgId = $request->session()->get('active_organization_id');

            if ($requestedOrgId !== null) {
                $organization = $user->organizations()
                    ->wherePivot('is_active', true)
                    ->where('organizations.id', $requestedOrgId)
                    ->first();
            }

            if ($organization === null) {
                $organization = $user->organizations()
                    ->wherePivot('is_active', true)
                    ->orderBy('organizations.id')
                    ->first();
            }
        }

        if ($organization === null) {
            $organization = Organization::where('is_demo', true)->orderBy('id')->first();
        }

        if ($organization !== null) {
            $this->tenantContext->set($organization);
            $request->session()->put('active_organization_id', $organization->id);
        }

        return $next($request);
    }
}