import { usePage } from '@inertiajs/react';
import {
    DEMO_COST_ENTRIES,
    DEMO_EXCEPTIONS,
    DEMO_IMPORT_BATCHES,
    DEMO_INVOICE_LINES,
    DEMO_MAPPING_TEMPLATES,
    DEMO_ORGANIZATION,
    DEMO_PROJECTS,
    DEMO_TIME_ENTRIES,
    getPortfolioSummaries,
} from '@/data/mockMarginBridgeData';
import type {
    DemoCostEntry,
    DemoException,
    DemoImportBatch,
    DemoInvoiceLine,
    DemoProject,
    DemoTimeEntry,
    MappingTemplate,
    ProjectFinancialSummary,
} from '@/types/marginbridge';

interface RawWorkspacePayload {
    organization?: {
        id: string;
        name: string;
        countryCode: string;
        baseCurrency: 'EUR' | 'HUF';
        defaultLocale: string;
        defaultTargetMarginPercent: number;
        isDemo: boolean;
    };
    members?: {
        id: string;
        name: string;
        email: string;
        role: string;
        isActive: boolean;
    }[];
    projects?: DemoProject[];
    portfolioInvoiced?: ProjectFinancialSummary[];
    portfolioContract?: ProjectFinancialSummary[];
    timeEntries?: Array<
        Omit<DemoTimeEntry, 'provenance'> & {
            importBatchId?: string;
            sourceRowNumber?: number;
            sourceReference?: string;
        }
    >;
    invoiceLines?: Array<
        Omit<DemoInvoiceLine, 'provenance'> & {
            importBatchId?: string;
            sourceRowNumber?: number;
            sourceReference?: string;
        }
    >;
    costEntries?: Array<
        Omit<DemoCostEntry, 'provenance'> & {
            importBatchId?: string;
            sourceRowNumber?: number;
            sourceReference?: string;
        }
    >;
    exceptions?: Array<{
        id: string;
        code: string;
        projectCode: string | null;
        ruleKey: DemoException['ruleKey'];
        severity: DemoException['severity'];
        title: string;
        reason: string;
        estimatedImpactNet: number | null;
        currency: 'EUR' | 'HUF' | null;
        status: DemoException['status'];
        assignedUser: string | null;
        importBatchId?: string;
        sourceRowNumber?: number;
        sourceReference?: string;
        detectedAt: string;
    }>;
    importBatches?: Array<{
        id: string;
        batchCode: string;
        importType: DemoImportBatch['importType'];
        originalFilename: string;
        mappingTemplateName: string;
        status: DemoImportBatch['status'];
        totalRows: number;
        importedRows: number;
        skippedRows: number;
        errorRows: number;
        duplicateSuspects: number;
        importedAt: string;
        uploadedBy: string;
    }>;
    mappingTemplates?: Array<{
        id: string;
        name: string;
        importType: MappingTemplate['importType'];
        sourceSystemHint: string;
        columnMap: Record<string, string>;
    }>;
    recentAuditLogs?: Array<{
        id: string;
        action: string;
        userName: string;
        metadata: Record<string, unknown>;
        createdAt: string;
    }>;
}

export function useMarginBridgeWorkspace() {
    const page = usePage<{ workspace?: RawWorkspacePayload | null; flash?: { status?: string | null } }>();
    const raw = page.props.workspace;

    if (!raw || !raw.organization) {
        return {
            isLiveDatabase: false,
            flashStatus: page.props.flash?.status ?? null,
            organization: {
                id: 'demo',
                name: DEMO_ORGANIZATION.name,
                countryCode: 'HU',
                baseCurrency: DEMO_ORGANIZATION.baseCurrency,
                defaultLocale: 'hu',
                defaultTargetMarginPercent: DEMO_ORGANIZATION.defaultTargetMarginPercent,
                isDemo: true,
            },
            members: [],
            projects: DEMO_PROJECTS,
            getPortfolio: (base: 'invoiced_net' | 'contract_net') => getPortfolioSummaries(base),
            timeEntries: DEMO_TIME_ENTRIES,
            invoiceLines: DEMO_INVOICE_LINES,
            costEntries: DEMO_COST_ENTRIES,
            exceptions: DEMO_EXCEPTIONS,
            importBatches: DEMO_IMPORT_BATCHES,
            mappingTemplates: DEMO_MAPPING_TEMPLATES,
            recentAuditLogs: [],
        };
    }

    const batchMetaById = new Map<string, { code: string; fileName: string; templateName: string; importedAt: string }>();
    const batchMetaByCode = new Map<string, { code: string; fileName: string; templateName: string; importedAt: string }>();

    for (const b of raw.importBatches ?? []) {
        const meta = {
            code: b.batchCode,
            fileName: b.originalFilename,
            templateName: b.mappingTemplateName,
            importedAt: b.importedAt,
        };
        batchMetaById.set(String(b.id), meta);
        batchMetaByCode.set(b.batchCode, meta);
    }

    const buildProvenance = (
        batchRef: string | undefined,
        rowNumber: number | undefined,
        externalRef: string | undefined,
        fallbackDate: string,
    ) => {
        const meta =
            (batchRef ? batchMetaById.get(batchRef) ?? batchMetaByCode.get(batchRef) : undefined) ?? {
                code: batchRef || 'DB-LIVE',
                fileName: 'PostgreSQL',
                templateName: 'Kanonikus séma',
                importedAt: fallbackDate,
            };

        return {
            importBatchId: meta.code,
            fileName: meta.fileName,
            rowNumber: rowNumber ?? 0,
            externalRef: externalRef || null,
            mappingTemplateName: meta.templateName,
            importedAt: meta.importedAt,
        };
    };

    const timeEntries: DemoTimeEntry[] = (raw.timeEntries ?? []).map((ts) => ({
        ...ts,
        provenance: buildProvenance(ts.importBatchId, ts.sourceRowNumber, ts.sourceReference, ts.workDate),
    }));

    const invoiceLines: DemoInvoiceLine[] = (raw.invoiceLines ?? []).map((inv) => ({
        ...inv,
        provenance: buildProvenance(inv.importBatchId, inv.sourceRowNumber, inv.sourceReference, inv.issueDate),
    }));

    const costEntries: DemoCostEntry[] = (raw.costEntries ?? []).map((c) => ({
        ...c,
        provenance: buildProvenance(c.importBatchId, c.sourceRowNumber, c.sourceReference, c.costDate),
    }));

    const exceptions: DemoException[] = (raw.exceptions ?? []).map((ex) => ({
        id: ex.id,
        projectCode: ex.projectCode,
        ruleKey: ex.ruleKey,
        severity: ex.severity,
        title: ex.title,
        reason: ex.reason,
        estimatedImpactNet: ex.estimatedImpactNet,
        currency: ex.currency,
        status: ex.status,
        assignedTo: ex.assignedUser,
        detectedAt: ex.detectedAt,
        provenance: buildProvenance(ex.importBatchId, ex.sourceRowNumber, ex.sourceReference, ex.detectedAt),
    }));

    const importBatches: DemoImportBatch[] = (raw.importBatches ?? []).map((b) => ({
        id: b.batchCode,
        importType: b.importType,
        fileName: b.originalFilename,
        fileHash: 'postgres-verified',
        mappingTemplateName: b.mappingTemplateName,
        status: b.status,
        totalRows: b.totalRows,
        importedRows: b.importedRows,
        skippedRows: b.skippedRows,
        errorRows: b.errorRows,
        duplicateSuspects: b.duplicateSuspects,
        importedBy: b.uploadedBy,
        importedAt: b.importedAt,
    }));

    const mappingTemplates: MappingTemplate[] = (raw.mappingTemplates ?? []).map((tpl) => ({
        id: tpl.id,
        name: tpl.name,
        importType: tpl.importType,
        sourceSystemHint: tpl.sourceSystemHint,
        columnMap: tpl.columnMap,
        updatedAt: '',
    }));

    return {
        isLiveDatabase: true,
        flashStatus: page.props.flash?.status ?? null,
        organization: raw.organization,
        members: raw.members ?? [],
        projects: raw.projects ?? [],
        getPortfolio: (base: 'invoiced_net' | 'contract_net') =>
            base === 'contract_net' ? (raw.portfolioContract ?? []) : (raw.portfolioInvoiced ?? []),
        timeEntries,
        invoiceLines,
        costEntries,
        exceptions,
        importBatches,
        mappingTemplates,
        recentAuditLogs: raw.recentAuditLogs ?? [],
    };
}
