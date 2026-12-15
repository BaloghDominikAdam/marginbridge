<?php

use App\Http\Controllers\ExceptionController;
use App\Http\Controllers\ImportController;
use App\Http\Controllers\OrganizationSettingsController;
use App\Http\Controllers\OrganizationWorkspaceController;
use App\Http\Controllers\ProjectController;
use App\Models\User;
use Database\Seeders\MarginBridgeDemoSeeder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

if (app()->environment('local')) {
    Route::get('/demo-login', function () {
        $user = User::where('email', 'kovacs.peter@marginbridge-demo.hu')->first();

        if ($user === null) {
            app(MarginBridgeDemoSeeder::class)->run();
            $user = User::where('email', 'kovacs.peter@marginbridge-demo.hu')->firstOrFail();
        }

        Auth::login($user);

        return redirect()->route('dashboard');
    })->name('demo.login');
}

Route::middleware(['auth'])->group(function () {
    Route::inertia('onboarding/organization', 'marginbridge/OrganizationOnboarding')->name('organizations.create');
    Route::post('organizations', [OrganizationWorkspaceController::class, 'store'])->name('organizations.store');
    Route::post('organizations/{organization}/switch', [OrganizationWorkspaceController::class, 'switch'])->name('organizations.switch');

    Route::inertia('dashboard', 'dashboard')->name('dashboard');

    Route::inertia('projects', 'marginbridge/ProjectsIndex')->name('projects.index');
    Route::post('projects', [ProjectController::class, 'store'])->name('projects.store');
    Route::patch('projects/{project}', [ProjectController::class, 'update'])->name('projects.update');
    Route::get('projects/{code}', function (string $code) {
        return inertia('marginbridge/ProjectDetail', [
            'projectCode' => $code,
        ]);
    })->name('projects.show');

    Route::inertia('imports', 'marginbridge/ImportsIndex')->name('imports.index');
    Route::inertia('imports/wizard', 'marginbridge/ImportWizard')->name('imports.wizard');
    Route::post('imports/stage', [ImportController::class, 'stage'])->name('imports.stage');
    Route::post('imports/{batch}/commit', [ImportController::class, 'commit'])->name('imports.commit');

    Route::inertia('exceptions', 'marginbridge/ExceptionsIndex')->name('exceptions.index');
    Route::patch('exceptions/{exception}', [ExceptionController::class, 'updateStatus'])->name('exceptions.update');
    Route::patch('costs/{costEntry}/assign', [ExceptionController::class, 'assignOrphanCost'])->name('costs.assign');

    Route::inertia('reports', 'marginbridge/ReportsIndex')->name('reports.index');

    Route::inertia('organization-settings', 'marginbridge/SettingsIndex')->name('organization.settings');
    Route::patch('organization-settings', [OrganizationSettingsController::class, 'update'])->name('organization.settings.update');
    Route::post('organization-settings/reset-demo', [OrganizationSettingsController::class, 'resetDemo'])->name('organization.settings.reset-demo');
});

require __DIR__.'/settings.php';
