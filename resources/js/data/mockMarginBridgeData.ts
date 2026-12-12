import {
    DemoCostEntry,
    DemoException,
    DemoImportBatch,
    DemoInvoiceLine,
    DemoProject,
    DemoTimeEntry,
    MappingTemplate,
    ProjectFinancialSummary,
} from '@/types/marginbridge';

export const DEMO_ORGANIZATION = {
    name: 'Kovács Ipari Szerelő és Karbantartó Kft. (DEMO)',
    baseCurrency: 'EUR' as const,
    defaultTargetMarginPercent: 18,
    fiscalNote:
        'Operatív projektkontrolling nézet szintetikus demó adatokkal. Nem helyettesíti a hivatalos könyvelési beszámolót.',
};

export const DEMO_PROJECTS: DemoProject[] = [
    {
        id: 'prj-1',
        code: 'AT-2026-01',
        name: 'Linz Logisztikai Csarnok Acélszerkezet Szerelés',
        clientName: 'AlpenBau Logistik GmbH',
        countryCode: 'AT',
        location: 'Linz, Ausztria',
        currency: 'EUR',
        startsAt: '2026-09-01',
        endsAt: '2026-12-20',
        contractValueNet: 145000,
        budgetCostNet: 112000,
        targetMarginPercent: 20,
        status: 'Active',
        lastUpdatedAt: '2026-12-11 16:40',
    },
    {
        id: 'prj-2',
        code: 'DE-2026-04',
        name: 'München Gépsor Telepítés és Csővezeték-építés',
        clientName: 'SüdTech Industrieanlagen AG',
        countryCode: 'DE',
        location: 'München, Németország',
        currency: 'EUR',
        startsAt: '2026-10-05',
        endsAt: '2027-01-31',
        contractValueNet: 98000,
        budgetCostNet: 78000,
        targetMarginPercent: 18,
        status: 'Active',
        lastUpdatedAt: '2026-12-12 09:15',
    },
    {
        id: 'prj-3',
        code: 'HU-2026-09',
        name: 'Győr Gyártócsarnok Villamos Karbantartás',
        clientName: 'PannonPack Zrt. (Demo)',
        countryCode: 'HU',
        location: 'Győr, Magyarország',
        currency: 'EUR',
        startsAt: '2026-08-15',
        endsAt: '2026-11-30',
        contractValueNet: 54000,
        budgetCostNet: 41000,
        targetMarginPercent: 22,
        status: 'Completed',
        lastUpdatedAt: '2026-12-08 14:20',
    },
];

export const DEMO_TIME_ENTRIES: DemoTimeEntry[] = [
    {
        id: 'ts-101',
        projectCode: 'AT-2026-01',
        workDate: '2026-11-18',
        workerRef: 'WRK-101',
        hours: 160,
        approvalStatus: 'approved',
        billable: true,
        clientRateNet: 52,
        internalCostRate: 28,
        currency: 'EUR',
        invoicedLineId: 'inv-201',
        description: 'Csarnok főtartó szerelés – 46-47. hét',
        provenance: {
            importBatchId: 'IMP-2026-014',
            fileName: 'timesheets_nov_2026.csv',
            rowNumber: 2,
            externalRef: 'TS-8841',
            mappingTemplateName: 'SubPRO Heti Munkaidő Export',
            importedAt: '2026-12-10 10:12',
        },
    },
    {
        id: 'ts-102',
        projectCode: 'AT-2026-01',
        workDate: '2026-12-04',
        workerRef: 'WRK-104',
        hours: 84,
        approvalStatus: 'approved',
        billable: true,
        clientRateNet: 55,
        internalCostRate: 30,
        currency: 'EUR',
        invoicedLineId: null, // Jóváhagyott, de még NINCS számlázva!
        description: 'Darupálya beállítás – 49. hét (számlázásra vár)',
        provenance: {
            importBatchId: 'IMP-2026-014',
            fileName: 'timesheets_nov_2026.csv',
            rowNumber: 5,
            externalRef: 'TS-8890',
            mappingTemplateName: 'SubPRO Heti Munkaidő Export',
            importedAt: '2026-12-10 10:12',
        },
    },
    {
        id: 'ts-103',
        projectCode: 'DE-2026-04',
        workDate: '2026-11-28',
        workerRef: 'WRK-109',
        hours: 120,
        approvalStatus: 'approved',
        billable: true,
        clientRateNet: 58,
        internalCostRate: null, // HIÁNYZÓ belső óraköltség – nem szabad 0-nak venni!
        currency: 'EUR',
        invoicedLineId: 'inv-202',
        description: 'Rozsdamentes csőhegesztés – alvállalkozói / új dolgozói ráta hiányzik',
        provenance: {
            importBatchId: 'IMP-2026-014',
            fileName: 'timesheets_nov_2026.csv',
            rowNumber: 9,
            externalRef: 'TS-8912',
            mappingTemplateName: 'SubPRO Heti Munkaidő Export',
            importedAt: '2026-12-10 10:12',
        },
    },
    {
        id: 'ts-104',
        projectCode: 'DE-2026-04',
        workDate: '2026-12-06',
        workerRef: 'WRK-102',
        hours: 64,
        approvalStatus: 'approved',
        billable: true,
        clientRateNet: 58,
        internalCostRate: 31,
        currency: 'EUR',
        invoicedLineId: null, // Számlázatlan jóváhagyott órák
        description: 'Nyomáspróba előkészítés – 49. hét',
        provenance: {
            importBatchId: 'IMP-2026-014',
            fileName: 'timesheets_nov_2026.csv',
            rowNumber: 11,
            externalRef: 'TS-8930',
            mappingTemplateName: 'SubPRO Heti Munkaidő Export',
            importedAt: '2026-12-10 10:12',
        },
    },
    {
        id: 'ts-105',
        projectCode: 'HU-2026-09',
        workDate: '2026-11-12',
        workerRef: 'WRK-107',
        hours: 210,
        approvalStatus: 'approved',
        billable: true,
        clientRateNet: 42,
        internalCostRate: 21,
        currency: 'EUR',
        invoicedLineId: 'inv-203',
        description: 'Főelosztó karbantartás és mérés',
        provenance: {
            importBatchId: 'IMP-2026-011',
            fileName: 'timesheets_oct_2026.csv',
            rowNumber: 14,
            externalRef: 'TS-8510',
            mappingTemplateName: 'SubPRO Heti Munkaidő Export',
            importedAt: '2026-11-25 08:50',
        },
    },
];

export const DEMO_INVOICE_LINES: DemoInvoiceLine[] = [
    {
        id: 'inv-201',
        invoiceNumber: 'INV-2026-0412',
        invoiceType: 'outgoing',
        projectCode: 'AT-2026-01',
        issueDate: '2026-11-20',
        dueDate: '2026-12-20',
        counterparty: 'AlpenBau Logistik GmbH',
        amountType: 'net',
        netAmount: 82500,
        grossAmount: 82500, // Fordított adózás (EU B2B)
        currency: 'EUR',
        paymentStatus: 'partially_paid',
        paidAmount: 50000,
        paidAt: '2026-12-02',
        description: '1. részszámla – szerkezetépítés és 46-47. heti órák',
        provenance: {
            importBatchId: 'IMP-2026-015',
            fileName: 'outgoing_invoices_q4.csv',
            rowNumber: 3,
            externalRef: 'SZLA-412',
            mappingTemplateName: 'Számlázó Export (Nettó/Bruttó)',
            importedAt: '2026-12-11 14:05',
        },
    },
    {
        id: 'inv-202',
        invoiceNumber: 'INV-2026-0389',
        invoiceType: 'outgoing',
        projectCode: 'DE-2026-04',
        issueDate: '2026-10-28',
        dueDate: '2026-11-27', // LEJÁRT!
        counterparty: 'SüdTech Industrieanlagen AG',
        amountType: 'net',
        netAmount: 44000,
        grossAmount: 44000,
        currency: 'EUR',
        paymentStatus: 'overdue',
        paidAmount: 0,
        paidAt: null,
        description: 'Előleg és 1. mérföldkő számla (15 napja lejárt)',
        provenance: {
            importBatchId: 'IMP-2026-015',
            fileName: 'outgoing_invoices_q4.csv',
            rowNumber: 6,
            externalRef: 'SZLA-389',
            mappingTemplateName: 'Számlázó Export (Nettó/Bruttó)',
            importedAt: '2026-12-11 14:05',
        },
    },
    {
        id: 'inv-203',
        invoiceNumber: 'INV-2026-0405',
        invoiceType: 'outgoing',
        projectCode: 'HU-2026-09',
        issueDate: '2026-11-18',
        dueDate: '2026-12-03',
        counterparty: 'PannonPack Zrt. (Demo)',
        amountType: 'net',
        netAmount: 54000,
        grossAmount: 68580,
        currency: 'EUR',
        paymentStatus: 'paid',
        paidAmount: 54000,
        paidAt: '2026-12-01',
        description: 'Végszámla – teljes kivitelezés',
        provenance: {
            importBatchId: 'IMP-2026-015',
            fileName: 'outgoing_invoices_q4.csv',
            rowNumber: 8,
            externalRef: 'SZLA-405',
            mappingTemplateName: 'Számlázó Export (Nettó/Bruttó)',
            importedAt: '2026-12-11 14:05',
        },
    },
];

export const DEMO_COST_ENTRIES: DemoCostEntry[] = [
    {
        id: 'cst-301',
        projectCode: 'AT-2026-01',
        rawProjectCode: 'AT-2026-01',
        costDate: '2026-11-15',
        category: 'subcontractor',
        supplierRef: 'SUP-AT-19 (StahlMontage AT)',
        amountType: 'net',
        netAmount: 38400,
        grossAmount: 38400,
        currency: 'EUR',
        description: 'Alvállalkozói hegesztő brigád számla',
        provenance: {
            importBatchId: 'IMP-2026-016',
            fileName: 'project_costs_nov_dec.csv',
            rowNumber: 2,
            externalRef: 'COST-701',
            mappingTemplateName: 'Könyvelési Költség Export',
            importedAt: '2026-12-11 16:40',
        },
    },
    {
        id: 'cst-302',
        projectCode: 'AT-2026-01',
        rawProjectCode: 'AT-2026-01',
        costDate: '2026-11-29',
        category: 'accommodation',
        supplierRef: 'SUP-AT-04 (Gasthof Linz)',
        amountType: 'net',
        netAmount: 19800,
        grossAmount: 21780,
        currency: 'EUR',
        description: 'Csapat szállás Linz – novemberi elszámolás',
        provenance: {
            importBatchId: 'IMP-2026-016',
            fileName: 'project_costs_nov_dec.csv',
            rowNumber: 4,
            externalRef: 'COST-704',
            mappingTemplateName: 'Könyvelési Költség Export',
            importedAt: '2026-12-11 16:40',
        },
    },
    {
        id: 'cst-303',
        projectCode: 'AT-2026-01',
        rawProjectCode: 'AT-2026-01',
        costDate: '2026-12-03',
        category: 'equipment',
        supplierRef: 'SUP-AT-22 (RentLift GmbH)',
        amountType: 'net',
        netAmount: 14200,
        grossAmount: 17040,
        currency: 'EUR',
        description: 'Ollós emelő bérlés (többlet napok miatt árrés csökkent)',
        provenance: {
            importBatchId: 'IMP-2026-016',
            fileName: 'project_costs_nov_dec.csv',
            rowNumber: 7,
            externalRef: 'COST-709',
            mappingTemplateName: 'Könyvelési Költség Export',
            importedAt: '2026-12-11 16:40',
        },
    },
    {
        id: 'cst-304',
        projectCode: 'DE-2026-04',
        rawProjectCode: 'DE-2026-04',
        costDate: '2026-11-22',
        category: 'material',
        supplierRef: 'SUP-DE-08 (Bavaria Pipe GmbH)',
        amountType: 'net',
        netAmount: 24500,
        grossAmount: 29155,
        currency: 'EUR',
        description: 'Saválló csőidomok és szerelvények',
        provenance: {
            importBatchId: 'IMP-2026-016',
            fileName: 'project_costs_nov_dec.csv',
            rowNumber: 9,
            externalRef: 'COST-712',
            mappingTemplateName: 'Könyvelési Költség Export',
            importedAt: '2026-12-11 16:40',
        },
    },
    {
        id: 'cst-305',
        projectCode: 'HU-2026-09',
        rawProjectCode: 'HU-2026-09',
        costDate: '2026-11-10',
        category: 'material',
        supplierRef: 'SUP-HU-03 (ElectroVill Kft.)',
        amountType: 'net',
        netAmount: 29800,
        grossAmount: 37846,
        currency: 'EUR',
        description: 'Kapcsolószekrények és kábelezési anyagok',
        provenance: {
            importBatchId: 'IMP-2026-012',
            fileName: 'project_costs_oct.csv',
            rowNumber: 5,
            externalRef: 'COST-650',
            mappingTemplateName: 'Könyvelési Költség Export',
            importedAt: '2026-11-26 11:10',
        },
    },
    {
        id: 'cst-306',
        projectCode: null, // ÁRVA KÖLTSÉG – ismeretlen PRJ-999 hivatkozás!
        rawProjectCode: 'PRJ-999',
        costDate: '2026-12-05',
        category: 'travel',
        supplierRef: 'SUP-EU-11 (TransAuto Fleet)',
        amountType: 'net',
        netAmount: 3450,
        grossAmount: 4140,
        currency: 'EUR',
        description: 'Kisbusz bérleti díj és autópálya-matrica (ismeretlen PRJ-999 kód)',
        provenance: {
            importBatchId: 'IMP-2026-016',
            fileName: 'project_costs_nov_dec.csv',
            rowNumber: 12,
            externalRef: 'COST-718',
            mappingTemplateName: 'Könyvelési Költség Export',
            importedAt: '2026-12-11 16:40',
        },
    },
];

export const DEMO_IMPORT_BATCHES: DemoImportBatch[] = [
    {
        id: 'IMP-2026-016',
        importType: 'costs',
        fileName: 'project_costs_nov_dec.csv',
        fileHash: 'sha256:9f84c2...a18d',
        mappingTemplateName: 'Könyvelési Költség Export',
        status: 'completed_with_warnings',
        totalRows: 12,
        importedRows: 11,
        skippedRows: 1,
        errorRows: 1,
        duplicateSuspects: 1,
        importedBy: 'Nagy Eszter (Finance)',
        importedAt: '2026-12-11 16:40',
    },
    {
        id: 'IMP-2026-015',
        importType: 'invoices',
        fileName: 'outgoing_invoices_q4.csv',
        fileHash: 'sha256:3b71e9...44c0',
        mappingTemplateName: 'Számlázó Export (Nettó/Bruttó)',
        status: 'completed',
        totalRows: 8,
        importedRows: 8,
        skippedRows: 0,
        errorRows: 0,
        duplicateSuspects: 0,
        importedBy: 'Nagy Eszter (Finance)',
        importedAt: '2026-12-11 14:05',
    },
    {
        id: 'IMP-2026-014',
        importType: 'timesheets',
        fileName: 'timesheets_nov_2026.csv',
        fileHash: 'sha256:7d12a4...90f2',
        mappingTemplateName: 'SubPRO Heti Munkaidő Export',
        status: 'completed_with_warnings',
        totalRows: 15,
        importedRows: 14,
        skippedRows: 0,
        errorRows: 1,
        duplicateSuspects: 0,
        importedBy: 'Tóth Gábor (Project Manager)',
        importedAt: '2026-12-10 10:12',
    },
];

export const DEMO_EXCEPTIONS: DemoException[] = [
    {
        id: 'EXC-001',
        projectCode: 'AT-2026-01',
        ruleKey: 'unbilled_approved_hours',
        severity: 'critical',
        title: '84 jóváhagyott munkaóra nincs számlához rendelve',
        reason: 'WRK-104 jóváhagyott, számlázható órái (49. hét) még nem szerepelnek kimenő számlán.',
        estimatedImpactNet: 4620,
        currency: 'EUR',
        status: 'open',
        assignedTo: 'Nagy Eszter (Finance)',
        detectedAt: '2026-12-10 10:15',
        provenance: DEMO_TIME_ENTRIES[1].provenance,
    },
    {
        id: 'EXC-002',
        projectCode: null,
        ruleKey: 'unassigned_cost',
        severity: 'critical',
        title: 'Projekthez nem rendelt költségtétel (PRJ-999)',
        reason: 'A forrásfájlban szereplő "PRJ-999" projektkód nem található az aktív projektek között; 3 450 EUR nettó költség nincs projektre terhelve.',
        estimatedImpactNet: 3450,
        currency: 'EUR',
        status: 'open',
        assignedTo: 'Tóth Gábor (Project Manager)',
        detectedAt: '2026-12-11 16:42',
        provenance: DEMO_COST_ENTRIES[5].provenance,
    },
    {
        id: 'EXC-003',
        projectCode: 'DE-2026-04',
        ruleKey: 'missing_cost_rate',
        severity: 'warning',
        title: 'Hiányzó belső óraköltség (120 óra)',
        reason: 'WRK-109 munkaóráinál üres az internal_cost_rate mező. A munkaerőköltség és a projektárrés jelenleg hiányos (nem nullának számolva).',
        estimatedImpactNet: null,
        currency: 'EUR',
        status: 'open',
        assignedTo: 'Nagy Eszter (Finance)',
        detectedAt: '2026-12-10 10:15',
        provenance: DEMO_TIME_ENTRIES[2].provenance,
    },
    {
        id: 'EXC-004',
        projectCode: 'AT-2026-01',
        ruleKey: 'low_margin',
        severity: 'warning',
        title: 'Projektárrés a 20%-os célküszöb alatt (jelenleg 7,4%)',
        reason: 'A számlázott árbevételre (82 500 EUR) vetített ismert költség (79 400 EUR) miatt a fedezet elmarad a tervezett 20%-tól.',
        estimatedImpactNet: 13400,
        currency: 'EUR',
        status: 'acknowledged',
        assignedTo: 'Kovács Péter (Owner)',
        detectedAt: '2026-12-11 16:45',
        provenance: DEMO_COST_ENTRIES[2].provenance,
    },
    {
        id: 'EXC-005',
        projectCode: 'DE-2026-04',
        ruleKey: 'overdue_invoice',
        severity: 'critical',
        title: 'Lejárt kimenő számla: INV-2026-0389',
        reason: 'Fizetési határidő (2026-11-27) lejárt, a 44 000 EUR nettó összeg még nincs kiegyenlítve.',
        estimatedImpactNet: 44000,
        currency: 'EUR',
        status: 'open',
        assignedTo: 'Nagy Eszter (Finance)',
        detectedAt: '2026-12-11 14:10',
        provenance: DEMO_INVOICE_LINES[1].provenance,
    },
    {
        id: 'EXC-006',
        projectCode: 'DE-2026-04',
        ruleKey: 'unbilled_approved_hours',
        severity: 'warning',
        title: '64 jóváhagyott munkaóra számlázásra vár',
        reason: 'WRK-102 49. heti jóváhagyott órái még nincsenek kiszámlázva.',
        estimatedImpactNet: 3712,
        currency: 'EUR',
        status: 'open',
        assignedTo: 'Tóth Gábor (Project Manager)',
        detectedAt: '2026-12-10 10:15',
        provenance: DEMO_TIME_ENTRIES[3].provenance,
    },
];

export const DEMO_MAPPING_TEMPLATES: MappingTemplate[] = [
    {
        id: 'tpl-1',
        name: 'SubPRO Heti Munkaidő Export',
        importType: 'timesheets',
        sourceSystemHint: 'SubPRO CSV',
        columnMap: {
            project_code: 'Projekt_ID',
            work_date: 'Datum',
            worker_ref: 'Dolgozo_Kod',
            hours: 'Jovahagyott_Ora',
            approval_status: 'Statusz',
            billable: 'Szamlazhato',
            client_rate_net: 'Ugyfel_Oradij_Netto',
            internal_cost_rate: 'Belso_Orakoltseg',
            currency: 'Deviza',
            source_reference: 'Sor_ID',
        },
        updatedAt: '2026-12-01',
    },
    {
        id: 'tpl-2',
        name: 'Számlázó Export (Nettó/Bruttó)',
        importType: 'invoices',
        sourceSystemHint: 'Billingo / Számlázz.hu CSV',
        columnMap: {
            invoice_number: 'Szamlaszam',
            invoice_type: 'Irany',
            project_code: 'Projekt_Hivatkozas',
            issue_date: 'Kelt',
            due_date: 'Fizetesi_Hatarido',
            customer_or_supplier: 'Partner_Nev',
            net_amount: 'Netto_Osszeg',
            gross_amount: 'Brutto_Osszeg',
            currency: 'Penznem',
            payment_status: 'Fizetesi_Statusz',
            paid_amount: 'Kifizetett_Osszeg',
            paid_at: 'Kifizetes_Datuma',
            source_reference: 'Tetel_ID',
        },
        updatedAt: '2026-11-28',
    },
    {
        id: 'tpl-3',
        name: 'Könyvelési Költség Export',
        importType: 'costs',
        sourceSystemHint: 'Könyvelői Főkönyvi Kivonat CSV',
        columnMap: {
            project_code: 'Munkaszam',
            cost_date: 'Teljesites_Datum',
            category: 'Koltsegnem',
            supplier_ref: 'Szallito_Kod',
            description: 'Megjegyzes',
            net_amount: 'Netto_Ertek',
            currency: 'Deviza',
            source_reference: 'Bizonylat_Sor',
        },
        updatedAt: '2026-12-05',
    },
];

/**
 * Kiszámítja egy projekt összesített pénzügyi mutatóit a szigorú szabályok szerint:
 * - A hiányzó költség / óraráta SOHA nem 0, hanem külön jelölve van.
 * - A becsült számlázatlan órák elkülönülnek a kiállított számláktól.
 * - Ha a bevételi bázis 0 vagy null, az árrés nem számolható (null).
 */
export function calculateProjectSummary(
    project: DemoProject,
    revenueBaseType: 'invoiced_net' | 'contract_net' = 'invoiced_net',
): ProjectFinancialSummary {
    const projectInvoices = DEMO_INVOICE_LINES.filter(
        (inv) => inv.projectCode === project.code && inv.invoiceType === 'outgoing',
    );
    const invoicedNet = projectInvoices.reduce((sum, inv) => sum + (inv.netAmount ?? 0), 0);

    const hasUnknownPaymentData = projectInvoices.some(
        (inv) => inv.paymentStatus === 'unknown' || inv.paidAmount === null,
    );
    const paidAmount = projectInvoices.reduce((sum, inv) => sum + (inv.paidAmount ?? 0), 0);

    const projectTime = DEMO_TIME_ENTRIES.filter((ts) => ts.projectCode === project.code);
    const approvedTime = projectTime.filter((ts) => ts.approvalStatus === 'approved');
    const approvedHoursTotal = approvedTime.reduce((sum, ts) => sum + ts.hours, 0);

    const unbilledApproved = approvedTime.filter(
        (ts) => ts.billable && ts.invoicedLineId === null,
    );
    const unbilledApprovedHours = unbilledApproved.reduce((sum, ts) => sum + ts.hours, 0);

    let hasMissingClientRateForUnbilled = false;
    const unbilledEstimatedNet = unbilledApproved.reduce((sum, ts) => {
        if (ts.clientRateNet === null) {
            hasMissingClientRateForUnbilled = true;
            return sum;
        }
        return sum + ts.hours * ts.clientRateNet;
    }, 0);

    let hoursWithMissingCostRate = 0;
    const knownLabourCostNet = approvedTime.reduce((sum, ts) => {
        if (ts.internalCostRate === null) {
            hoursWithMissingCostRate += ts.hours;
            return sum;
        }
        return sum + ts.hours * ts.internalCostRate;
    }, 0);

    const projectCosts = DEMO_COST_ENTRIES.filter((c) => c.projectCode === project.code);
    const subcontractorCostNet = projectCosts
        .filter((c) => c.category === 'subcontractor')
        .reduce((sum, c) => sum + (c.netAmount ?? 0), 0);

    const otherDirectCostNet = projectCosts
        .filter((c) => c.category !== 'subcontractor' && c.category !== 'labour')
        .reduce((sum, c) => sum + (c.netAmount ?? 0), 0);

    const hasMissingDirectCostAmount = projectCosts.some((c) => c.netAmount === null);
    const totalKnownCostNet = knownLabourCostNet + subcontractorCostNet + otherDirectCostNet;
    const hasIncompleteCostData = hoursWithMissingCostRate > 0 || hasMissingDirectCostAmount;

    const revenueBaseNet =
        revenueBaseType === 'invoiced_net' ? invoicedNet : project.contractValueNet;

    let marginNet: number | null = null;
    let marginPercent: number | null = null;

    if (revenueBaseNet !== null && revenueBaseNet > 0) {
        marginNet = revenueBaseNet - totalKnownCostNet;
        marginPercent = Number(((marginNet / revenueBaseNet) * 100).toFixed(1));
    }

    const isBelowTargetMargin =
        marginPercent !== null && marginPercent < project.targetMarginPercent;

    const openExceptionsCount = DEMO_EXCEPTIONS.filter(
        (e) => e.projectCode === project.code && (e.status === 'open' || e.status === 'acknowledged'),
    ).length;

    return {
        project,
        invoicedNet,
        paidAmount,
        hasUnknownPaymentData,
        approvedHoursTotal,
        unbilledApprovedHours,
        unbilledEstimatedNet,
        hasMissingClientRateForUnbilled,
        knownLabourCostNet,
        hoursWithMissingCostRate,
        subcontractorCostNet,
        otherDirectCostNet,
        totalKnownCostNet,
        hasIncompleteCostData,
        revenueBaseType,
        revenueBaseNet,
        marginNet,
        marginPercent,
        isBelowTargetMargin,
        openExceptionsCount,
    };
}

export function getPortfolioSummaries(
    revenueBaseType: 'invoiced_net' | 'contract_net' = 'invoiced_net',
): ProjectFinancialSummary[] {
    return DEMO_PROJECTS.map((project) => calculateProjectSummary(project, revenueBaseType));
}

export function formatCurrency(amount: number | null, currency: string = 'EUR'): string {
    if (amount === null) {
        return 'Hiányzó adat';
    }
    return new Intl.NumberFormat('hu-HU', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
    }).format(amount);
}