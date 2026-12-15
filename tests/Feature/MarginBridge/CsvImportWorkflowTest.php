<?php

use App\Models\AuditLog;
use App\Models\ImportBatch;
use App\Models\MappingTemplate;
use App\Models\Organization;
use App\Models\Project;
use App\Models\TimeEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;

uses(RefreshDatabase::class);

test('two-step csv import stages rows, preserves null cost rates, and skips duplicates on re-import', function () {
    $org = Organization::create([
        'name' => 'Import Teszt Kft.',
        'slug' => 'import-teszt-kft',
        'country_code' => 'HU',
        'base_currency' => 'EUR',
        'default_locale' => 'hu',
        'default_target_margin_percent' => 20.0,
        'is_demo' => false,
    ]);

    $user = User::factory()->create();
    $org->users()->attach($user->id, ['role' => 'owner', 'is_active' => true]);

    Project::create([
        'organization_id' => $org->id,
        'code' => 'AT-2026-01',
        'name' => 'Linz Csarnok',
        'client_name' => 'AlpenBau GmbH',
        'country_code' => 'AT',
        'currency' => 'EUR',
        'status' => 'Active',
        'contract_value_net' => 145000,
        'target_margin_percent' => 20.0,
    ]);

    $template = MappingTemplate::create([
        'organization_id' => $org->id,
        'name' => 'SubPRO Teszt Sablon',
        'import_type' => 'timesheets',
        'source_system_hint' => 'SubPRO',
        'column_map' => [
            'project_code' => 'Projekt_ID',
            'work_date' => 'Datum',
            'worker_ref' => 'Dolgozo_Kod',
            'hours' => 'Jovahagyott_Ora',
            'approval_status' => 'Statusz',
            'billable' => 'Szamlazhato',
            'client_rate_net' => 'Ugyfel_Oradij_Netto',
            'internal_cost_rate' => 'Belso_Orakoltseg',
            'currency' => 'Deviza',
            'external_reference' => 'Sor_ID',
        ],
    ]);

    $this->actingAs($user)
        ->withSession(['active_organization_id' => $org->id]);

    $csvRows = implode("\n", [
        'Projekt_ID;Datum;Dolgozo_Kod;Jovahagyott_Ora;Statusz;Szamlazhato;Ugyfel_Oradij_Netto;Belso_Orakoltseg;Deviza;Sor_ID',
        'AT-2026-01;2026-12-12;WRK-104;40;approved;1;55;30;EUR;TS-9001',
        'AT-2026-01;2026-12-12;WRK-112;32;approved;1;58;;EUR;TS-9002',
    ]);

    $file = UploadedFile::fake()->createWithContent('heti_munkaido.csv', $csvRows);

    // 1. Lépés: Staging
    $this->post('/imports/stage', [
        'import_type' => 'timesheets',
        'mapping_template_id' => $template->id,
        'file' => $file,
    ])->assertOk();

    $batch = ImportBatch::withoutGlobalScopes()->where('organization_id', $org->id)->first();
    expect($batch)->not->toBeNull()
        ->and($batch->total_rows)->toBe(2)
        ->and($batch->error_rows)->toBe(0);

    // 2. Lépés: Commit
    $this->post("/imports/{$batch->id}/commit", [
        'skip_duplicates' => true,
    ])->assertRedirect('/imports');

    expect($batch->fresh()->imported_rows)->toBe(2)
        ->and(TimeEntry::withoutGlobalScopes()->where('organization_id', $org->id)->count())->toBe(2);

    $missingRateEntry = TimeEntry::withoutGlobalScopes()
        ->where('organization_id', $org->id)
        ->where('external_reference', 'TS-9002')
        ->first();

    expect($missingRateEntry)->not->toBeNull()
        ->and($missingRateEntry->internal_cost_rate)->toBeNull()
        ->and((float) $missingRateEntry->hours)->toBe(32.0);

    // 3. Lépés: Ugyanazon CSV újbóli feltöltése -> duplikációk felismerése és kihagyása
    $duplicateFile = UploadedFile::fake()->createWithContent('heti_munkaido_ujra.csv', $csvRows);

    $this->post('/imports/stage', [
        'import_type' => 'timesheets',
        'mapping_template_id' => $template->id,
        'file' => $duplicateFile,
    ])->assertOk();

    $secondBatch = ImportBatch::withoutGlobalScopes()
        ->where('organization_id', $org->id)
        ->where('id', '!=', $batch->id)
        ->first();

    expect($secondBatch)->not->toBeNull()
        ->and($secondBatch->duplicate_suspects)->toBe(2);

    $this->post("/imports/{$secondBatch->id}/commit", [
        'skip_duplicates' => true,
    ])->assertRedirect('/imports');

    // Továbbra is csak 2 munkaidő-rekord van az adatbázisban
    expect(TimeEntry::withoutGlobalScopes()->where('organization_id', $org->id)->count())->toBe(2);

    // Audit napló bejegyzés létrejött
    expect(AuditLog::where('organization_id', $org->id)->exists())->toBeTrue();
});
