import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Clock,
    FileSpreadsheet,
    Info,
    Receipt,
    TrendingDown,
    Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SourceTraceButton } from '@/components/marginbridge/SourceTraceButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    calculateProjectSummary,
    DEMO_COST_ENTRIES,
    DEMO_EXCEPTIONS,
    DEMO_INVOICE_LINES,
    DEMO_PROJECTS,
    DEMO_TIME_ENTRIES,
} from '@/data/mockMarginBridgeData';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface ProjectDetailProps {
    projectCode: string;
}

type DetailTab =
    | 'overview'
    | 'invoices'
    | 'hours'
    | 'costs'
    | 'exceptions'
    | 'sources';

export default function ProjectDetail({ projectCode }: ProjectDetailProps) {
    const { t, formatCurrency, formatNumber, formatPercent, formatDate } = useI18n();
    const [activeTab, setActiveTab] = useState<DetailTab>('overview');
    const [revenueBase, setRevenueBase] = useState<'invoiced_net' | 'contract_net'>('invoiced_net');

    const project = useMemo(
        () => DEMO_PROJECTS.find((p) => p.code === projectCode) ?? DEMO_PROJECTS[0],
        [projectCode],
    );

    const summary = useMemo(
        () => calculateProjectSummary(project, revenueBase),
        [project, revenueBase],
    );

    const projectInvoices = useMemo(
        () => DEMO_INVOICE_LINES.filter((i) => i.projectCode === project.code),
        [project.code],
    );

    const projectTimeEntries = useMemo(
        () => DEMO_TIME_ENTRIES.filter((ts) => ts.projectCode === project.code),
        [project.code],
    );

    const projectCosts = useMemo(
        () => DEMO_COST_ENTRIES.filter((c) => c.projectCode === project.code),
        [project.code],
    );

    const projectExceptions = useMemo(
        () => DEMO_EXCEPTIONS.filter((e) => e.projectCode === project.code),
        [project.code],
    );

    const allSourceRows = useMemo(() => {
        return [
            ...projectInvoices.map((inv) => ({
                id: inv.id,
                type: 'invoice',
                summary: `${inv.invoiceNumber} – ${inv.description}`,
                amountLabel: formatCurrency(inv.netAmount, inv.currency),
                provenance: inv.provenance,
            })),
            ...projectTimeEntries.map((ts) => ({
                id: ts.id,
                type: 'timesheet',
                summary: `${formatDate(ts.workDate)} | ${ts.workerRef} (${formatNumber(ts.hours, 1)}) – ${ts.description}`,
                amountLabel:
                    ts.internalCostRate !== null
                        ? formatCurrency(ts.hours * ts.internalCostRate, ts.currency)
                        : t.common.missingData,
                provenance: ts.provenance,
            })),
            ...projectCosts.map((c) => ({
                id: c.id,
                type: `cost:${c.category}`,
                summary: `${formatDate(c.costDate)} | ${c.supplierRef} – ${c.description}`,
                amountLabel: formatCurrency(c.netAmount, c.currency),
                provenance: c.provenance,
            })),
        ];
    }, [projectInvoices, projectTimeEntries, projectCosts, formatCurrency, formatDate, formatNumber, t]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.projects, href: '/projects' },
        { title: project.code, href: `/projects/${project.code}` },
    ];

    const tabs: { key: DetailTab; label: string; count?: number }[] = [
        { key: 'overview', label: t.projectDetail.tabOverview },
        { key: 'invoices', label: t.projectDetail.tabInvoices, count: projectInvoices.length },
        { key: 'hours', label: t.projectDetail.tabHours, count: projectTimeEntries.length },
        { key: 'costs', label: t.projectDetail.tabCosts, count: projectCosts.length },
        { key: 'exceptions', label: t.projectDetail.tabExceptions, count: projectExceptions.length },
        { key: 'sources', label: t.projectDetail.tabSources, count: allSourceRows.length },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${project.code} – ${project.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Vissza link és fejléc */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                        <Link
                            href="/projects"
                            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="size-3.5" />
                            {t.projectDetail.backToProjects}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-sm font-semibold text-primary">
                                {project.code}
                            </span>
                            <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
                            <Badge variant={project.status === 'Active' ? 'default' : 'secondary'}>
                                {project.status}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {t.projectDetail.clientLabel}:{' '}
                            <span className="font-medium text-foreground">{project.clientName}</span>{' '}
                            • {project.location} • {t.common.period}: {formatDate(project.startsAt)} –{' '}
                            {formatDate(project.endsAt)} • {t.common.currencyLabel}: {project.currency}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                            {t.dashboard.revenueBaseLabel}
                        </span>
                        <div className="inline-flex rounded-lg border bg-muted p-1">
                            <button
                                type="button"
                                onClick={() => setRevenueBase('invoiced_net')}
                                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                    revenueBase === 'invoiced_net'
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {t.dashboard.invoicedNetOption}
                            </button>
                            <button
                                type="button"
                                onClick={() => setRevenueBase('contract_net')}
                                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                    revenueBase === 'contract_net'
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                {t.dashboard.contractNetOption}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Adatminőségi figyelmeztetés, ha hiányzik költségráta */}
                {summary.hasIncompleteCostData && (
                    <div className="flex items-start gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3.5 text-sm">
                        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div>
                            <div className="font-semibold text-amber-800 dark:text-amber-300">
                                {t.projectDetail.incompleteCostTitle} (
                                {formatNumber(summary.hoursWithMissingCostRate, 0)}{' '}
                                {t.projectDetail.missingRateHoursSub})
                            </div>
                            <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">
                                {t.projectDetail.incompleteCostDesc}
                            </p>
                        </div>
                    </div>
                )}

                {/* Tab navigáció */}
                <div className="flex gap-1 overflow-x-auto border-b pb-px">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition ${
                                activeTab === tab.key
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                            }`}
                        >
                            <span>{tab.label}</span>
                            {tab.count !== undefined && (
                                <Badge variant="secondary" className="px-1.5 py-0 text-[11px]">
                                    {formatNumber(tab.count, 0)}
                                </Badge>
                            )}
                        </button>
                    ))}
                </div>

                {/* 1. TAB: OVERVIEW */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-medium text-muted-foreground">
                                        {t.dashboard.kpiContractNet}
                                    </CardTitle>
                                    <Wallet className="size-4 text-primary" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {formatCurrency(project.contractValueNet, project.currency)}
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {t.projectDetail.budgetCostLabel}:{' '}
                                        {formatCurrency(project.budgetCostNet, project.currency)}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-medium text-muted-foreground">
                                        {t.dashboard.kpiInvoicedNet}
                                    </CardTitle>
                                    <Receipt className="size-4 text-primary" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {formatCurrency(summary.invoicedNet, project.currency)}
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {t.projectDetail.paidAmountLabel}:{' '}
                                        {formatCurrency(summary.paidAmount, project.currency)}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-medium text-muted-foreground">
                                        {t.dashboard.kpiUnbilledHours}
                                    </CardTitle>
                                    <Clock className="size-4 text-amber-500" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                        {formatCurrency(
                                            summary.unbilledEstimatedNet,
                                            project.currency,
                                        )}
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {formatNumber(summary.unbilledApprovedHours, 0)}{' '}
                                        {t.projectDetail.unbilledEstimateSub}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <CardTitle className="text-xs font-medium text-muted-foreground">
                                        {t.projects.colMargin}
                                    </CardTitle>
                                    <TrendingDown className="size-4 text-primary" />
                                </CardHeader>
                                <CardContent>
                                    <div
                                        className={`text-2xl font-bold ${
                                            summary.isBelowTargetMargin
                                                ? 'text-destructive'
                                                : 'text-emerald-600 dark:text-emerald-400'
                                        }`}
                                    >
                                        {formatPercent(summary.marginPercent)}
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {t.projectDetail.marginAmountLabel}:{' '}
                                        {formatCurrency(summary.marginNet, project.currency)} (
                                        {t.dashboard.targetLabel}:{' '}
                                        {formatPercent(project.targetMarginPercent)})
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Költségbontás kártya */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    {t.projectDetail.costBreakdownTitle}
                                </CardTitle>
                                <CardDescription>
                                    {t.projectDetail.costBreakdownDesc} ({formatDate(project.startsAt)}{' '}
                                    – {formatDate(project.endsAt)})
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="divide-y text-sm">
                                    <div className="flex items-center justify-between py-3">
                                        <div>
                                            <div className="font-medium">
                                                {t.projectDetail.labourCostTitle}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {t.projectDetail.labourCostDesc}
                                            </div>
                                        </div>
                                        <div className="text-right font-mono font-medium">
                                            {formatCurrency(
                                                summary.knownLabourCostNet,
                                                project.currency,
                                            )}
                                            {summary.hoursWithMissingCostRate > 0 && (
                                                <div className="text-xs text-amber-600">
                                                    +{' '}
                                                    {formatNumber(
                                                        summary.hoursWithMissingCostRate,
                                                        0,
                                                    )}{' '}
                                                    {t.projectDetail.missingRateHoursSub}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between py-3">
                                        <div>
                                            <div className="font-medium">
                                                {t.projectDetail.subcontractorCostTitle}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {t.projectDetail.subcontractorCostDesc}
                                            </div>
                                        </div>
                                        <div className="font-mono font-medium">
                                            {formatCurrency(
                                                summary.subcontractorCostNet,
                                                project.currency,
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between py-3">
                                        <div>
                                            <div className="font-medium">
                                                {t.projectDetail.otherDirectCostTitle}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {t.projectDetail.otherDirectCostDesc}
                                            </div>
                                        </div>
                                        <div className="font-mono font-medium">
                                            {formatCurrency(
                                                summary.otherDirectCostNet,
                                                project.currency,
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between bg-muted/30 px-2 py-3.5 font-semibold">
                                        <div>{t.projectDetail.totalKnownCostTitle}</div>
                                        <div className="font-mono">
                                            {formatCurrency(
                                                summary.totalKnownCostNet,
                                                project.currency,
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* 2. TAB: REVENUE & INVOICES */}
                {activeTab === 'invoices' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {t.projectDetail.invoicesCardTitle}
                            </CardTitle>
                            <CardDescription>
                                {t.projectDetail.invoicesCardDesc}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b text-xs text-muted-foreground">
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colInvoiceNo}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colIssueDue}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colDescription}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projectDetail.colNetAmount}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projectDetail.colGrossAmount}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.common.status}
                                            </th>
                                            <th className="pb-3 text-right font-medium">
                                                {t.projectDetail.colSource}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {projectInvoices.map((inv) => (
                                            <tr key={inv.id}>
                                                <td className="py-3 pr-4 font-mono font-medium">
                                                    {inv.invoiceNumber}
                                                </td>
                                                <td className="py-3 pr-4 text-xs">
                                                    <div>
                                                        {t.projectDetail.issuedLabel}:{' '}
                                                        {formatDate(inv.issueDate)}
                                                    </div>
                                                    <div className="text-muted-foreground">
                                                        {t.projectDetail.dueLabel}:{' '}
                                                        {inv.dueDate
                                                            ? formatDate(inv.dueDate)
                                                            : t.projectDetail.noDueDate}
                                                    </div>
                                                </td>
                                                <td className="py-3 pr-4">{inv.description}</td>
                                                <td className="py-3 pr-4 text-right font-mono font-medium">
                                                    {formatCurrency(inv.netAmount, inv.currency)}
                                                </td>
                                                <td className="py-3 pr-4 text-right font-mono text-muted-foreground">
                                                    {formatCurrency(inv.grossAmount, inv.currency)}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <Badge
                                                        variant={
                                                            inv.paymentStatus === 'overdue'
                                                                ? 'destructive'
                                                                : inv.paymentStatus === 'paid'
                                                                  ? 'default'
                                                                  : 'secondary'
                                                        }
                                                    >
                                                        {inv.paymentStatus}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 text-right">
                                                    <SourceTraceButton
                                                        metricTitle={inv.invoiceNumber}
                                                        metricValue={formatCurrency(
                                                            inv.netAmount,
                                                            inv.currency,
                                                        )}
                                                        provenance={inv.provenance}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 3. TAB: HOURS & LABOUR */}
                {activeTab === 'hours' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {t.projectDetail.hoursCardTitle}
                            </CardTitle>
                            <CardDescription>{t.projectDetail.hoursCardDesc}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b text-xs text-muted-foreground">
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colDateRef}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colActivity}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projectDetail.colHours}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projectDetail.colInternalCost}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colBilling}
                                            </th>
                                            <th className="pb-3 text-right font-medium">
                                                {t.projectDetail.colSource}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {projectTimeEntries.map((ts) => (
                                            <tr key={ts.id}>
                                                <td className="py-3 pr-4">
                                                    <div className="font-mono text-xs font-semibold">
                                                        {ts.workerRef}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {formatDate(ts.workDate)}
                                                    </div>
                                                </td>
                                                <td className="py-3 pr-4">{ts.description}</td>
                                                <td className="py-3 pr-4 text-right font-mono font-medium">
                                                    {formatNumber(ts.hours, 1)}
                                                </td>
                                                <td className="py-3 pr-4 text-right font-mono">
                                                    {ts.internalCostRate === null ? (
                                                        <Badge
                                                            variant="outline"
                                                            className="border-amber-500/50 text-amber-600"
                                                        >
                                                            {t.common.missingData}
                                                        </Badge>
                                                    ) : (
                                                        <div>
                                                            <div>
                                                                {formatCurrency(
                                                                    ts.hours * ts.internalCostRate,
                                                                    ts.currency,
                                                                )}
                                                            </div>
                                                            <div className="text-[11px] text-muted-foreground">
                                                                (
                                                                {formatCurrency(
                                                                    ts.internalCostRate,
                                                                    ts.currency,
                                                                )}
                                                                /h)
                                                            </div>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {ts.invoicedLineId ? (
                                                        <Badge variant="default">
                                                            {t.projectDetail.billedBadge}
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="destructive">
                                                            {t.projectDetail.unbilledBadge} (
                                                            {formatCurrency(
                                                                ts.hours * (ts.clientRateNet ?? 0),
                                                                ts.currency,
                                                            )}
                                                            )
                                                        </Badge>
                                                    )}
                                                </td>
                                                <td className="py-3 text-right">
                                                    <SourceTraceButton
                                                        metricTitle={`${ts.workerRef} (${formatNumber(ts.hours, 1)}h)`}
                                                        metricValue={
                                                            ts.internalCostRate !== null
                                                                ? formatCurrency(
                                                                      ts.hours * ts.internalCostRate,
                                                                      ts.currency,
                                                                  )
                                                                : t.common.missingData
                                                        }
                                                        provenance={ts.provenance}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 4. TAB: COSTS */}
                {activeTab === 'costs' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {t.projectDetail.costsCardTitle}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b text-xs text-muted-foreground">
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colDate}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colCategory}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colSupplierDesc}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projectDetail.colNetAmount}
                                            </th>
                                            <th className="pb-3 text-right font-medium">
                                                {t.projectDetail.colSource}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {projectCosts.map((c) => (
                                            <tr key={c.id}>
                                                <td className="py-3 pr-4 font-mono text-xs">
                                                    {formatDate(c.costDate)}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <Badge variant="outline">{c.category}</Badge>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <div className="font-medium">{c.supplierRef}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {c.description}
                                                    </div>
                                                </td>
                                                <td className="py-3 pr-4 text-right font-mono font-medium">
                                                    {formatCurrency(c.netAmount, c.currency)}
                                                </td>
                                                <td className="py-3 text-right">
                                                    <SourceTraceButton
                                                        metricTitle={c.supplierRef}
                                                        metricValue={formatCurrency(
                                                            c.netAmount,
                                                            c.currency,
                                                        )}
                                                        provenance={c.provenance}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 5. TAB: EXCEPTIONS */}
                {activeTab === 'exceptions' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {t.projectDetail.exceptionsCardTitle}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {projectExceptions.length === 0 ? (
                                <p className="text-sm text-muted-foreground">
                                    {t.projectDetail.noProjectExceptions}
                                </p>
                            ) : (
                                projectExceptions.map((exc) => (
                                    <div
                                        key={exc.id}
                                        className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
                                    >
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Badge
                                                    variant={
                                                        exc.severity === 'critical'
                                                            ? 'destructive'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {exc.severity}
                                                </Badge>
                                                <span className="font-semibold">{exc.title}</span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                {exc.reason}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <SourceTraceButton
                                                metricTitle={exc.title}
                                                metricValue={
                                                    exc.estimatedImpactNet !== null
                                                        ? formatCurrency(
                                                              exc.estimatedImpactNet,
                                                              exc.currency ?? 'EUR',
                                                          )
                                                        : t.common.missingData
                                                }
                                                provenance={exc.provenance}
                                            />
                                            <Button asChild size="sm" variant="outline">
                                                <Link href="/exceptions">
                                                    {t.projectDetail.manageBtn}
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* 6. TAB: IMPORTS / SOURCE RECORDS */}
                {activeTab === 'sources' && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <FileSpreadsheet className="size-4 text-primary" />
                                {t.projectDetail.sourcesCardTitle}
                            </CardTitle>
                            <CardDescription>
                                {t.projectDetail.sourcesCardDesc}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b text-xs text-muted-foreground">
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colType}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colRecord}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colSourceFile}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projectDetail.colBatchRow}
                                            </th>
                                            <th className="pb-3 text-right font-medium">
                                                {t.projectDetail.colValue}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {allSourceRows.map((row) => (
                                            <tr key={row.id}>
                                                <td className="py-3 pr-4">
                                                    <Badge variant="outline">{row.type}</Badge>
                                                </td>
                                                <td className="py-3 pr-4">{row.summary}</td>
                                                <td className="py-3 pr-4 font-mono text-xs">
                                                    {row.provenance.fileName}
                                                </td>
                                                <td className="py-3 pr-4 font-mono text-xs">
                                                    {row.provenance.importBatchId} (#
                                                    {row.provenance.rowNumber})
                                                </td>
                                                <td className="py-3 text-right font-mono font-medium">
                                                    {row.amountLabel}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Info className="size-3.5 text-primary" />
                    <span>{t.projectDetail.footerProvenanceNote}</span>
                </div>
            </div>
        </AppLayout>
    );
}