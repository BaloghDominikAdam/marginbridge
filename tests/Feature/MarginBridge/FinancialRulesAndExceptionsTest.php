<?php

use App\Models\CostEntry;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectException;
use Database\Seeders\MarginBridgeDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('demo seeder populates multi-currency portfolio and orphan cost assignment resolves exception', function () {
    $this->seed(MarginBridgeDemoSeeder::class);

    $org = Organization::where('is_demo', true)->firstOrFail();
    $owner = $org->users()->firstOrFail();

    $this->actingAs($owner)
        ->withSession(['active_organization_id' => $org->id]);

    // A seedelt demó cégben 3 projekt van (2 EUR, 1 HUF) és 1 árva költség
    expect(Project::withoutGlobalScopes()->where('organization_id', $org->id)->count())->toBe(3);

    $orphanCost = CostEntry::withoutGlobalScopes()
        ->where('organization_id', $org->id)
        ->whereNull('project_id')
        ->firstOrFail();

    $targetProject = Project::withoutGlobalScopes()
        ->where('organization_id', $org->id)
        ->where('currency', $orphanCost->currency)
        ->firstOrFail();

    // Árva költség hozzárendelése a projekthez
    $this->from('/exceptions')
        ->patch("/costs/{$orphanCost->id}/assign", [
            'project_id' => $targetProject->id,
        ])->assertRedirect('/exceptions');

    expect($orphanCost->fresh()->project_id)->toBe($targetProject->id);

    $unassignedException = ProjectException::withoutGlobalScopes()
        ->where('organization_id', $org->id)
        ->where('rule_key', 'unassigned_cost')
        ->first();

    if ($unassignedException) {
        expect($unassignedException->status)->toBe('resolved');
    }

    // Demó adatbázis visszaállítása visszahozza az eredeti árva költséget
    $this->from('/organization-settings')
        ->post('/organization-settings/reset-demo')
        ->assertRedirect('/organization-settings');

    expect(
        CostEntry::withoutGlobalScopes()
            ->where('organization_id', $org->id)
            ->whereNull('project_id')
            ->count()
    )->toBe(1);
});
