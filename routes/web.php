<?php

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

// Kényelmi demo belépés kizárólag helyi fejlesztői környezetben az 1. fázisú prototípushoz
if (app()->environment('local')) {
    Route::get('/demo-login', function () {
        $user = User::firstOrCreate(
            ['email' => 'demo@marginbridge.test'],
            [
                'name' => 'Kovács Péter (Demo Owner)',
                'password' => bcrypt('password'),
            ]
        );

        if ($user->email_verified_at === null) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        Auth::login($user);

        return redirect()->route('dashboard');
    })->name('demo.login');
}

Route::middleware(['auth'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::inertia('projects', 'marginbridge/ProjectsIndex')->name('projects.index');
    Route::get('projects/{code}', function (string $code) {
        return inertia('marginbridge/ProjectDetail', [
            'projectCode' => $code,
        ]);
    })->name('projects.show');
    Route::inertia('imports', 'marginbridge/ImportsIndex')->name('imports.index');
    Route::inertia('imports/wizard', 'marginbridge/ImportWizard')->name('imports.wizard');
    Route::inertia('exceptions', 'marginbridge/ExceptionsIndex')->name('exceptions.index');
    Route::inertia('reports', 'marginbridge/ReportsIndex')->name('reports.index');
    Route::inertia('organization-settings', 'marginbridge/SettingsIndex')->name('organization.settings');
});

require __DIR__.'/settings.php';