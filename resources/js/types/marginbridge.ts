export type CurrencyCode = 'EUR' | 'HUF';

export type ProjectStatus = 'Draft' | 'Active' | 'On hold' | 'Completed' | 'Archived';

export type AmountType = 'net' | 'gross' | 'unknown';

export type CostCategory =
    | 'labour'
    | 'subcontractor'
    | 'accommodation'
    | 'travel'
    | 'material'
    | 'equipment'
    | 'other';

export type ExceptionSeverity = 'critical' | 'warning' | 'info';

export type ExceptionStatus = 'open' | 'acknowledged' | 'resolved' | 'ignored';

export interface SourceProvenance {
    importBatchId: string;
    fileName: string;
    rowNumber: number;
    externalRef: string | null;
    mappingTemplateName: string;
    importedAt: string;
}

export interface DemoProject {
    id: string;
    code: string;
    name: string;
    clientName: string;
    countryCode: 'AT' | 'DE' | 'HU' | 'SK';
    location: string;
    currency: CurrencyCode;
    startsAt: string;
    endsAt: string;
    contractValueNet: number | null;
    budgetCostNet: number | null;
    targetMarginPercent: number;
    status: ProjectStatus;
    lastUpdatedAt: string;
}

export interface DemoTimeEntry {
    id: string;
    projectCode: string | null;
    workDate: string;
    workerRef: string; // Pszeudonimizált azonosító, pl. WRK-104
    hours: number;
    approvalStatus: 'approved' | 'pending' | 'rejected';
    billable: boolean;
    clientRateNet: number | null;
    internalCostRate: number | null; // null = hiányzó adat, SOHA nem 0!
    currency: CurrencyCode;
    invoicedLineId: string | null;
    description: string;
    provenance: SourceProvenance;
}

export interface DemoInvoiceLine {
    id: string;
    invoiceNumber: string;
    invoiceType: 'outgoing' | 'incoming';
    projectCode: string | null;
    issueDate: string;
    dueDate: string | null;
    counterparty: string;
    amountType: AmountType;
    netAmount: number | null;
    grossAmount: number | null;
    currency: CurrencyCode;
    paymentStatus: 'paid' | 'partially_paid' | 'unpaid' | 'overdue' | 'unknown';
    paidAmount: number | null;
    paidAt: string | null;
    description: string;
    provenance: SourceProvenance;
}

export interface DemoCostEntry {
    id: string;
    projectCode: string | null; // null vagy ismeretlen kód = árva költség
    rawProjectCode: string | null;
    costDate: string;
    category: CostCategory;
    supplierRef: string;
    amountType: AmountType;
    netAmount: number | null;
    grossAmount: number | null;
    currency: CurrencyCode;
    description: string;
    provenance: SourceProvenance;
}

export interface DemoImportBatch {
    id: string;
    importType: 'timesheets' | 'invoices' | 'costs';
    fileName: string;
    fileHash: string;
    mappingTemplateName: string;
    status: 'completed' | 'completed_with_warnings' | 'failed';
    totalRows: number;
    importedRows: number;
    skippedRows: number;
    errorRows: number;
    duplicateSuspects: number;
    importedBy: string;
    importedAt: string;
}

export interface DemoException {
    id: string;
    projectCode: string | null;
    ruleKey:
        | 'unbilled_approved_hours'
        | 'unassigned_cost'
        | 'missing_cost_rate'
        | 'low_margin'
        | 'budget_exceeded'
        | 'overdue_invoice'
        | 'duplicate_suspect';
    severity: ExceptionSeverity;
    title: string;
    reason: string;
    estimatedImpactNet: number | null;
    currency: CurrencyCode | null;
    status: ExceptionStatus;
    assignedTo: string | null;
    detectedAt: string;
    provenance: SourceProvenance;
}

export interface MappingTemplate {
    id: string;
    name: string;
    importType: 'timesheets' | 'invoices' | 'costs';
    sourceSystemHint: string;
    columnMap: Record<string, string>;
    updatedAt: string;
}

export interface ProjectFinancialSummary {
    project: DemoProject;
    invoicedNet: number;
    paidAmount: number | null;
    hasUnknownPaymentData: boolean;
    approvedHoursTotal: number;
    unbilledApprovedHours: number;
    unbilledEstimatedNet: number;
    hasMissingClientRateForUnbilled: boolean;
    knownLabourCostNet: number;
    hoursWithMissingCostRate: number;
    subcontractorCostNet: number;
    otherDirectCostNet: number;
    totalKnownCostNet: number;
    hasIncompleteCostData: boolean;
    revenueBaseType: 'invoiced_net' | 'contract_net';
    revenueBaseNet: number | null;
    marginNet: number | null;
    marginPercent: number | null;
    isBelowTargetMargin: boolean;
    openExceptionsCount: number;
}