<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\CostEntry;
use App\Models\ImportBatch;
use App\Models\InvoiceLine;
use App\Models\MappingTemplate;
use App\Models\Organization;
use App\Models\Project;
use App\Models\ProjectException;
use App\Models\TimeEntry;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class MarginBridgeDemoSeeder extends Seeder
{
    public function run(): void
    {
        $org = Organization::updateOrCreate(
            ['slug' => 'kovacs-ipari-demo'],
            [
                'name' => 'Kovács Ipari Szerelő és Karbantartó Kft. (DEMO)',
                'country_code' => 'HU',
                'base_currency' => 'HUF',
                'default_locale' => 'hu',
                'default_target_margin_percent' => 18.00,
                'is_demo' => true,
            ]
        );

        app(TenantContext::class)->set($org);

        $owner = User::updateOrCreate(
            ['email' => 'kovacs.peter@marginbridge-demo.hu'],
            [
                'name' => 'Kovács Péter (Owner)',
                'password' => Hash::make('DemoPass2026!'),
                'email_verified_at' => now(),
            ]
        );

        $finance = User::updateOrCreate(
            ['email' => 'nagy.eszter@marginbridge-demo.hu'],
            [
                'name' => 'Nagy Eszter (Finance)',
                'password' => Hash::make('DemoPass2026!'),
                'email_verified_at' => now(),
            ]
        );

        $pm = User::updateOrCreate(
            ['email' => 'toth.gabor@marginbridge-demo.hu'],
            [
                'name' => 'Tóth Gábor (Project Manager)',
                'password' => Hash::make('DemoPass2026!'),
                'email_verified_at' => now(),
            ]
        );

        $org->users()->syncWithoutDetaching([
            $owner->id => ['role' => 'owner', 'is_active' => true],
            $finance->id => ['role' => 'finance_admin', 'is_active' => true],
            $pm->id => ['role' => 'project_manager', 'is_active' => true],
        ]);

        // 1. Mapping sablonok
        $tplTimesheet = MappingTemplate::updateOrCreate(
            ['organization_id' => $org->id, 'name' => 'SubPRO Heti Munkaidő Export'],
            [
                'import_type' => 'timesheets',
                'source_system_hint' => 'SubPRO CSV',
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
                    'source_reference' => 'Sor_ID',
                ],
                'options' => ['delimiter' => ';', 'date_format' => 'Y-m-d'],
            ]
        );

        $tplInvoice = MappingTemplate::updateOrCreate(
            ['organization_id' => $org->id, 'name' => 'Számlázó Export (Nettó/Bruttó)'],
            [
                'import_type' => 'invoices',
                'source_system_hint' => 'Billingo / Számlázz.hu CSV',
                'column_map' => [
                    'invoice_number' => 'Szamlaszam',
                    'invoice_type' => 'Irany',
                    'project_code' => 'Projekt_Hivatkozas',
                    'issue_date' => 'Kelt',
                    'due_date' => 'Fizetesi_Hatarido',
                    'customer_or_supplier' => 'Partner_Nev',
                    'net_amount' => 'Netto_Osszeg',
                    'gross_amount' => 'Brutto_Osszeg',
                    'currency' => 'Penznem',
                    'payment_status' => 'Fizetesi_Statusz',
                    'paid_amount' => 'Kifizetett_Osszeg',
                    'paid_at' => 'Kifizetes_Datuma',
                    'source_reference' => 'Tetel_ID',
                ],
                'options' => ['delimiter' => ';', 'date_format' => 'Y-m-d'],
            ]
        );

        $tplCost = MappingTemplate::updateOrCreate(
            ['organization_id' => $org->id, 'name' => 'Könyvelési Költség Export'],
            [
                'import_type' => 'costs',
                'source_system_hint' => 'Könyvelői Főkönyvi Kivonat CSV',
                'column_map' => [
                    'project_code' => 'Munkaszam',
                    'cost_date' => 'Teljesites_Datum',
                    'category' => 'Koltsegnem',
                    'supplier_ref' => 'Szallito_Kod',
                    'description' => 'Megjegyzes',
                    'net_amount' => 'Netto_Ertek',
                    'currency' => 'Deviza',
                    'source_reference' => 'Bizonylat_Sor',
                ],
                'options' => ['delimiter' => ';', 'date_format' => 'Y-m-d'],
            ]
        );

        // 2. Projektek
        $prjAt = Project::updateOrCreate(
            ['organization_id' => $org->id, 'code' => 'AT-2026-01'],
            [
                'name' => 'Linz Logisztikai Csarnok Acélszerkezet Szerelés',
                'client_name' => 'AlpenBau Logistik GmbH',
                'country_code' => 'AT',
                'location' => 'Linz, Ausztria',
                'currency' => 'EUR',
                'starts_at' => '2026-09-01',
                'ends_at' => '2026-12-20',
                'contract_value_net' => 145000.00,
                'budget_cost_net' => 112000.00,
                'target_margin_percent' => 20.00,
                'status' => 'Active',
            ]
        );

        $prjDe = Project::updateOrCreate(
            ['organization_id' => $org->id, 'code' => 'DE-2026-04'],
            [
                'name' => 'München Gépsor Telepítés és Csővezeték-építés',
                'client_name' => 'SüdTech Industrieanlagen AG',
                'country_code' => 'DE',
                'location' => 'München, Németország',
                'currency' => 'EUR',
                'starts_at' => '2026-10-05',
                'ends_at' => '2027-01-31',
                'contract_value_net' => 98000.00,
                'budget_cost_net' => 78000.00,
                'target_margin_percent' => 18.00,
                'status' => 'Active',
            ]
        );

        $prjHu = Project::updateOrCreate(
            ['organization_id' => $org->id, 'code' => 'HU-2026-09'],
            [
                'name' => 'Győr Gyártócsarnok Villamos Karbantartás',
                'client_name' => 'PannonPack Zrt. (Demo)',
                'country_code' => 'HU',
                'location' => 'Győr, Magyarország',
                'currency' => 'HUF',
                'starts_at' => '2026-08-15',
                'ends_at' => '2026-11-30',
                'contract_value_net' => 21600000.00,
                'budget_cost_net' => 16400000.00,
                'target_margin_percent' => 22.00,
                'status' => 'Completed',
            ]
        );

        // 3. Import kötegek
        $batchTimesheets = ImportBatch::updateOrCreate(
            ['organization_id' => $org->id, 'batch_code' => 'IMP-2026-014'],
            [
                'mapping_template_id' => $tplTimesheet->id,
                'uploaded_by' => $pm->id,
                'import_type' => 'timesheets',
                'original_filename' => 'timesheets_nov_2026.csv',
                'file_hash' => hash('sha256', 'demo-timesheets_nov_2026.csv'),
                'mapping_template_name' => $tplTimesheet->name,
                'status' => 'completed_with_warnings',
                'total_rows' => 15,
                'imported_rows' => 14,
                'skipped_rows' => 0,
                'error_rows' => 1,
                'duplicate_suspects' => 0,
                'imported_at' => '2026-12-10 10:12:00',
            ]
        );

        $batchInvoices = ImportBatch::updateOrCreate(
            ['organization_id' => $org->id, 'batch_code' => 'IMP-2026-015'],
            [
                'mapping_template_id' => $tplInvoice->id,
                'uploaded_by' => $finance->id,
                'import_type' => 'invoices',
                'original_filename' => 'outgoing_invoices_q4.csv',
                'file_hash' => hash('sha256', 'demo-outgoing_invoices_q4.csv'),
                'mapping_template_name' => $tplInvoice->name,
                'status' => 'completed',
                'total_rows' => 8,
                'imported_rows' => 8,
                'skipped_rows' => 0,
                'error_rows' => 0,
                'duplicate_suspects' => 0,
                'imported_at' => '2026-12-11 14:05:00',
            ]
        );

        $batchCosts = ImportBatch::updateOrCreate(
            ['organization_id' => $org->id, 'batch_code' => 'IMP-2026-016'],
            [
                'mapping_template_id' => $tplCost->id,
                'uploaded_by' => $finance->id,
                'import_type' => 'costs',
                'original_filename' => 'project_costs_nov_dec.csv',
                'file_hash' => hash('sha256', 'demo-project_costs_nov_dec.csv'),
                'mapping_template_name' => $tplCost->name,
                'status' => 'completed_with_warnings',
                'total_rows' => 12,
                'imported_rows' => 11,
                'skipped_rows' => 1,
                'error_rows' => 1,
                'duplicate_suspects' => 1,
                'imported_at' => '2026-12-11 16:40:00',
            ]
        );

        // 4. Számlasorok
        $inv201 = InvoiceLine::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'SZLA-412'],
            [
                'project_id' => $prjAt->id,
                'import_batch_id' => $batchInvoices->id,
                'source_row_number' => 3,
                'raw_project_code' => 'AT-2026-01',
                'invoice_number' => 'INV-2026-0412',
                'invoice_type' => 'outgoing',
                'issue_date' => '2026-11-20',
                'due_date' => '2026-12-20',
                'counterparty' => 'AlpenBau Logistik GmbH',
                'amount_type' => 'net',
                'net_amount' => 82500.00,
                'gross_amount' => 82500.00,
                'currency' => 'EUR',
                'payment_status' => 'partially_paid',
                'paid_amount' => 50000.00,
                'paid_at' => '2026-12-02',
                'description' => '1. részszámla – szerkezetépítés és 46-47. heti órák',
            ]
        );

        $inv202 = InvoiceLine::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'SZLA-389'],
            [
                'project_id' => $prjDe->id,
                'import_batch_id' => $batchInvoices->id,
                'source_row_number' => 6,
                'raw_project_code' => 'DE-2026-04',
                'invoice_number' => 'INV-2026-0389',
                'invoice_type' => 'outgoing',
                'issue_date' => '2026-10-28',
                'due_date' => '2026-11-27',
                'counterparty' => 'SüdTech Industrieanlagen AG',
                'amount_type' => 'net',
                'net_amount' => 44000.00,
                'gross_amount' => 44000.00,
                'currency' => 'EUR',
                'payment_status' => 'overdue',
                'paid_amount' => 0.00,
                'paid_at' => null,
                'description' => 'Előleg és 1. mérföldkő számla (15 napja lejárt)',
            ]
        );

        $inv203 = InvoiceLine::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'SZLA-405'],
            [
                'project_id' => $prjHu->id,
                'import_batch_id' => $batchInvoices->id,
                'source_row_number' => 8,
                'raw_project_code' => 'HU-2026-09',
                'invoice_number' => 'INV-2026-0405',
                'invoice_type' => 'outgoing',
                'issue_date' => '2026-11-18',
                'due_date' => '2026-12-03',
                'counterparty' => 'PannonPack Zrt. (Demo)',
                'amount_type' => 'net',
                'net_amount' => 21600000.00,
                'gross_amount' => 27432000.00,
                'currency' => 'HUF',
                'payment_status' => 'paid',
                'paid_amount' => 21600000.00,
                'paid_at' => '2026-12-01',
                'description' => 'Végszámla – teljes kivitelezés',
            ]
        );

        // 5. Munkaidő sorok
        TimeEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'TS-8841'],
            [
                'project_id' => $prjAt->id,
                'import_batch_id' => $batchTimesheets->id,
                'invoiced_line_id' => $inv201->id,
                'source_row_number' => 2,
                'raw_project_code' => 'AT-2026-01',
                'work_date' => '2026-11-18',
                'worker_ref' => 'WRK-101',
                'hours' => 160.00,
                'approval_status' => 'approved',
                'billable' => true,
                'client_rate_net' => 52.00,
                'internal_cost_rate' => 28.00,
                'currency' => 'EUR',
                'description' => 'Csarnok főtartó szerelés – 46-47. hét',
            ]
        );

        TimeEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'TS-8890'],
            [
                'project_id' => $prjAt->id,
                'import_batch_id' => $batchTimesheets->id,
                'invoiced_line_id' => null,
                'source_row_number' => 5,
                'raw_project_code' => 'AT-2026-01',
                'work_date' => '2026-12-04',
                'worker_ref' => 'WRK-104',
                'hours' => 84.00,
                'approval_status' => 'approved',
                'billable' => true,
                'client_rate_net' => 55.00,
                'internal_cost_rate' => 30.00,
                'currency' => 'EUR',
                'description' => 'Darupálya beállítás – 49. hét (számlázásra vár)',
            ]
        );

        TimeEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'TS-8912'],
            [
                'project_id' => $prjDe->id,
                'import_batch_id' => $batchTimesheets->id,
                'invoiced_line_id' => $inv202->id,
                'source_row_number' => 9,
                'raw_project_code' => 'DE-2026-04',
                'work_date' => '2026-11-28',
                'worker_ref' => 'WRK-109',
                'hours' => 120.00,
                'approval_status' => 'approved',
                'billable' => true,
                'client_rate_net' => 58.00,
                'internal_cost_rate' => null,
                'currency' => 'EUR',
                'description' => 'Rozsdamentes csőhegesztés – alvállalkozói / új dolgozói ráta hiányzik',
            ]
        );

        TimeEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'TS-8930'],
            [
                'project_id' => $prjDe->id,
                'import_batch_id' => $batchTimesheets->id,
                'invoiced_line_id' => null,
                'source_row_number' => 11,
                'raw_project_code' => 'DE-2026-04',
                'work_date' => '2026-12-06',
                'worker_ref' => 'WRK-102',
                'hours' => 64.00,
                'approval_status' => 'approved',
                'billable' => true,
                'client_rate_net' => 58.00,
                'internal_cost_rate' => 31.00,
                'currency' => 'EUR',
                'description' => 'Nyomáspróba előkészítés – 49. hét',
            ]
        );

        TimeEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'TS-8510'],
            [
                'project_id' => $prjHu->id,
                'import_batch_id' => $batchTimesheets->id,
                'invoiced_line_id' => $inv203->id,
                'source_row_number' => 14,
                'raw_project_code' => 'HU-2026-09',
                'work_date' => '2026-11-12',
                'worker_ref' => 'WRK-107',
                'hours' => 210.00,
                'approval_status' => 'approved',
                'billable' => true,
                'client_rate_net' => 16800.00,
                'internal_cost_rate' => 8400.00,
                'currency' => 'HUF',
                'description' => 'Főelosztó karbantartás és mérés',
            ]
        );

        // 6. Költségszámlák és közvetlen költségek
        CostEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'COST-701'],
            [
                'project_id' => $prjAt->id,
                'import_batch_id' => $batchCosts->id,
                'source_row_number' => 2,
                'raw_project_code' => 'AT-2026-01',
                'cost_date' => '2026-11-15',
                'category' => 'subcontractor',
                'supplier_ref' => 'SUP-AT-19 (StahlMontage AT)',
                'amount_type' => 'net',
                'net_amount' => 38400.00,
                'gross_amount' => 38400.00,
                'currency' => 'EUR',
                'description' => 'Alvállalkozói hegesztő brigád számla',
            ]
        );

        CostEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'COST-704'],
            [
                'project_id' => $prjAt->id,
                'import_batch_id' => $batchCosts->id,
                'source_row_number' => 4,
                'raw_project_code' => 'AT-2026-01',
                'cost_date' => '2026-11-29',
                'category' => 'accommodation',
                'supplier_ref' => 'SUP-AT-04 (Gasthof Linz)',
                'amount_type' => 'net',
                'net_amount' => 19800.00,
                'gross_amount' => 21780.00,
                'currency' => 'EUR',
                'description' => 'Csapat szállás Linz – novemberi elszámolás',
            ]
        );

        CostEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'COST-709'],
            [
                'project_id' => $prjAt->id,
                'import_batch_id' => $batchCosts->id,
                'source_row_number' => 7,
                'raw_project_code' => 'AT-2026-01',
                'cost_date' => '2026-12-03',
                'category' => 'equipment',
                'supplier_ref' => 'SUP-AT-22 (RentLift GmbH)',
                'amount_type' => 'net',
                'net_amount' => 14200.00,
                'gross_amount' => 17040.00,
                'currency' => 'EUR',
                'description' => 'Ollós emelő bérlés (többlet napok miatt árrés csökkent)',
            ]
        );

        CostEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'COST-712'],
            [
                'project_id' => $prjDe->id,
                'import_batch_id' => $batchCosts->id,
                'source_row_number' => 9,
                'raw_project_code' => 'DE-2026-04',
                'cost_date' => '2026-11-22',
                'category' => 'material',
                'supplier_ref' => 'SUP-DE-08 (Bavaria Pipe GmbH)',
                'amount_type' => 'net',
                'net_amount' => 24500.00,
                'gross_amount' => 29155.00,
                'currency' => 'EUR',
                'description' => 'Saválló csőidomok és szerelvények',
            ]
        );

        CostEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'COST-650'],
            [
                'project_id' => $prjHu->id,
                'import_batch_id' => $batchCosts->id,
                'source_row_number' => 5,
                'raw_project_code' => 'HU-2026-09',
                'cost_date' => '2026-11-10',
                'category' => 'material',
                'supplier_ref' => 'SUP-HU-03 (ElectroVill Kft.)',
                'amount_type' => 'net',
                'net_amount' => 11920000.00,
                'gross_amount' => 15138400.00,
                'currency' => 'HUF',
                'description' => 'Kapcsolószekrények és kábelezési anyagok',
            ]
        );

        CostEntry::updateOrCreate(
            ['organization_id' => $org->id, 'external_reference' => 'COST-718'],
            [
                'project_id' => null,
                'import_batch_id' => $batchCosts->id,
                'source_row_number' => 12,
                'raw_project_code' => 'PRJ-999',
                'cost_date' => '2026-12-05',
                'category' => 'travel',
                'supplier_ref' => 'SUP-EU-11 (TransAuto Fleet)',
                'amount_type' => 'net',
                'net_amount' => 3450.00,
                'gross_amount' => 4140.00,
                'currency' => 'EUR',
                'description' => 'Kisbusz bérleti díj és autópálya-matrica (ismeretlen PRJ-999 kód)',
            ]
        );

        // 7. Kivételek
        ProjectException::updateOrCreate(
            ['organization_id' => $org->id, 'exception_code' => 'EXC-001'],
            [
                'project_id' => $prjAt->id,
                'import_batch_id' => $batchTimesheets->id,
                'assigned_user_id' => $finance->id,
                'rule_key' => 'unbilled_approved_hours',
                'severity' => 'critical',
                'title' => '84 jóváhagyott munkaóra nincs számlához rendelve',
                'reason' => 'WRK-104 jóváhagyott, számlázható órái (49. hét) még nem szerepelnek kimenő számlán.',
                'estimated_impact_net' => 4620.00,
                'currency' => 'EUR',
                'status' => 'open',
                'source_row_number' => 5,
                'external_reference' => 'TS-8890',
                'detected_at' => '2026-12-10 10:15:00',
            ]
        );

        ProjectException::updateOrCreate(
            ['organization_id' => $org->id, 'exception_code' => 'EXC-002'],
            [
                'project_id' => null,
                'import_batch_id' => $batchCosts->id,
                'assigned_user_id' => $pm->id,
                'rule_key' => 'unassigned_cost',
                'severity' => 'critical',
                'title' => 'Projekthez nem rendelt költségtétel (PRJ-999)',
                'reason' => 'A forrásfájlban szereplő "PRJ-999" projektkód nem található az aktív projektek között; 3 450 EUR nettó költség nincs projektre terhelve.',
                'estimated_impact_net' => 3450.00,
                'currency' => 'EUR',
                'status' => 'open',
                'source_row_number' => 12,
                'external_reference' => 'COST-718',
                'detected_at' => '2026-12-11 16:42:00',
            ]
        );

        ProjectException::updateOrCreate(
            ['organization_id' => $org->id, 'exception_code' => 'EXC-003'],
            [
                'project_id' => $prjDe->id,
                'import_batch_id' => $batchTimesheets->id,
                'assigned_user_id' => $finance->id,
                'rule_key' => 'missing_cost_rate',
                'severity' => 'warning',
                'title' => 'Hiányzó belső óraköltség (120 óra)',
                'reason' => 'WRK-109 munkaóráinál üres az internal_cost_rate mező. A munkaerőköltség és a projektárrés jelenleg hiányos (nem nullának számolva).',
                'estimated_impact_net' => null,
                'currency' => 'EUR',
                'status' => 'open',
                'source_row_number' => 9,
                'external_reference' => 'TS-8912',
                'detected_at' => '2026-12-10 10:15:00',
            ]
        );

        ProjectException::updateOrCreate(
            ['organization_id' => $org->id, 'exception_code' => 'EXC-004'],
            [
                'project_id' => $prjAt->id,
                'import_batch_id' => $batchCosts->id,
                'assigned_user_id' => $owner->id,
                'rule_key' => 'low_margin',
                'severity' => 'warning',
                'title' => 'Projektárrés a 20%-os célküszöb alatt (jelenleg 6,8%)',
                'reason' => 'A számlázott árbevételre (82 500 EUR) vetített ismert költség (76 880 EUR) miatt a fedezet elmarad a tervezett 20%-tól.',
                'estimated_impact_net' => 13400.00,
                'currency' => 'EUR',
                'status' => 'acknowledged',
                'source_row_number' => 7,
                'external_reference' => 'COST-709',
                'detected_at' => '2026-12-11 16:45:00',
            ]
        );

        ProjectException::updateOrCreate(
            ['organization_id' => $org->id, 'exception_code' => 'EXC-005'],
            [
                'project_id' => $prjDe->id,
                'import_batch_id' => $batchInvoices->id,
                'assigned_user_id' => $finance->id,
                'rule_key' => 'overdue_invoice',
                'severity' => 'critical',
                'title' => 'Lejárt kimenő számla: INV-2026-0389',
                'reason' => 'Fizetési határidő (2026-11-27) lejárt, a 44 000 EUR nettó összeg még nincs kiegyenlítve.',
                'estimated_impact_net' => 44000.00,
                'currency' => 'EUR',
                'status' => 'open',
                'source_row_number' => 6,
                'external_reference' => 'SZLA-389',
                'detected_at' => '2026-12-11 14:10:00',
            ]
        );

        ProjectException::updateOrCreate(
            ['organization_id' => $org->id, 'exception_code' => 'EXC-006'],
            [
                'project_id' => $prjDe->id,
                'import_batch_id' => $batchTimesheets->id,
                'assigned_user_id' => $pm->id,
                'rule_key' => 'unbilled_approved_hours',
                'severity' => 'warning',
                'title' => '64 jóváhagyott munkaóra számlázásra vár',
                'reason' => 'WRK-102 49. heti jóváhagyott órái még nincsenek kiszámlázva.',
                'estimated_impact_net' => 3712.00,
                'currency' => 'EUR',
                'status' => 'open',
                'source_row_number' => 11,
                'external_reference' => 'TS-8930',
                'detected_at' => '2026-12-10 10:15:00',
            ]
        );

        AuditLog::create([
            'organization_id' => $org->id,
            'user_id' => $owner->id,
            'action' => 'demo.seeded',
            'entity_type' => Organization::class,
            'entity_id' => $org->id,
            'metadata' => ['source' => 'MarginBridgeDemoSeeder'],
        ]);
    }
}