<?php

use App\Models\CostEntry;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectException;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('a user cannot access or modify another organizations exception or orphan cost', function () {
    $orgA = Organization::create([
        'name' => 'Alpha Szerelő Kft.',
        'slug' => 'alpha-szerelo-kft',
        'country_code' => 'HU',
        'base_currency' => 'EUR',
        'default_locale' => 'hu',
        'default_target_margin_percent' => 20.0,
        'is_demo' => false,
    ]);

    $orgB = Organization::create([
        'name' => 'Beta Bau GmbH',
        'slug' => 'beta-bau-gmbh',
        'country_code' => 'AT',
        'base_currency' => 'EUR',
        'default_locale' => 'de',
        'default_target_margin_percent' => 18.0,
        'is_demo' => false,
    ]);

    $userA = User::factory()->create();
    $orgA->users()->attach($userA->id, ['role' => 'owner', 'is_active' => true]);

    $projectA = Project::create([
        'organization_id' => $orgA->id,
        'code' => 'ALPHA-01',
        'name' => 'Alpha Projekt',
        'client_name' => 'Kliens A',
        'country_code' => 'HU',
        'currency' => 'EUR',
        'status' => 'Active',
        'contract_value_net' => 50000,
        'target_margin_percent' => 20.0,
    ]);

    $projectB = Project::create([
        'organization_id' => $orgB->id,
        'code' => 'BETA-99',
        'name' => 'Titkos Beta Projekt',
        'client_name' => 'Kliens B',
        'country_code' => 'AT',
        'currency' => 'EUR',
        'status' => 'Active',
        'contract_value_net' => 120000,
        'target_margin_percent' => 18.0,
    ]);

    $exceptionB = ProjectException::create([
        'organization_id' => $orgB->id,
        'project_id' => $projectB->id,
        'exception_code' => 'EXC-BETA-1',
        'rule_key' => 'low_margin',
        'severity' => 'critical',
        'title' => 'Beta alacsony árrés',
        'reason' => 'Teszt ok',
        'estimated_impact_net' => 5000,
        'currency' => 'EUR',
        'status' => 'open',
        'detected_at' => now(),
    ]);

    $orphanCostB = CostEntry::create([
        'organization_id' => $orgB->id,
        'project_id' => null,
        'raw_project_code' => 'BETA-UNKNOWN',
        'cost_date' => '2026-12-10',
        'category' => 'equipment',
        'supplier_ref' => 'SUP-B',
        'description' => 'Beta árva költség',
        'net_amount' => 2500,
        'currency' => 'EUR',
    ]);

    $this->actingAs($userA)
        ->withSession(['active_organization_id' => $orgA->id]);

    // 1. Org A felhasználója nem zárhatja le Org B kivételét
    $this->patch("/exceptions/{$exceptionB->id}", [
        'status' => 'resolved',
    ]);

    expect(
        ProjectException::withoutGlobalScopes()->find($exceptionB->id)->status
    )->toBe('open');

    // 2. Org A felhasználója nem rendelheti saját projektjéhez Org B árva költségét
    $this->patch("/costs/{$orphanCostB->id}/assign", [
        'project_id' => $projectA->id,
    ]);

    expect(
        CostEntry::withoutGlobalScopes()->find($orphanCostB->id)->project_id
    )->toBeNull();
});
