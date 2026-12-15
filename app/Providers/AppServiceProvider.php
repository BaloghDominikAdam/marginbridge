<?php

namespace App\Providers;

use App\Models\Organization;
use App\Support\TenantContext;
use Illuminate\Support\ServiceProvider;
use Laravel\Cashier\Cashier;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->scoped(TenantContext::class, fn () => new TenantContext());
    }

    public function boot(): void
    {
        Cashier::useCustomerModel(Organization::class);
    }
}
