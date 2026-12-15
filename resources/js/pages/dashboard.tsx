import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowUpRight,
    Clock,
    Database,
    FileWarning,
    FolderKanban,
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
import { useMarginBridgeWorkspace } from '@/hooks/useMarginBridgeWorkspace';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { CurrencyCode } from '@/types/marginbridge';

export default function Dashboard() {
    const { t, formatCurrency, formatNumber, formatPercent } = useI18n();
    const {
        isLiveDatabase,
        organization,
        getPortfolio,
        costEntries,
        exceptions,
        importBatches,
        timeEntries,
        invoiceLines,
    } = useMarginBridgeWorkspace();

    const [revenueBase, setRevenueBase] = useState<'invoiced_net' | 'contract_net'>('invoiced_net');

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t.nav.dashboard,
            href: '/dashboard',
        },
    ];

    const summaries = useMemo(() => getPortfolio(revenueBase), [getPortfolio, revenueBase]);

    const currencies = useMemo(() => {
        const set = new Set<CurrencyCode>();
        for (const s of summaries) {
            set.add(s.project.currency);
        }
        return set.size > 0 ? Array.from(set) : [organization.baseCurrency];
    }, [summaries, organization.baseCurrency]);

    const sumByCurrency = (picker: (s: (typeof summaries)[number]) => number | null) => {
        const totals: Record<string, number> = {};
        for (const cur of currencies) {
            totals[cur] = 0;
        }
        for (const s of summaries) {
            const val = picker(s);
            if (val !== null) {
                totals[s.project.currency] = (totals[s.project.currency] ?? 0) + val;
            }
        }
        return totals;
    };

    const formatMultiCurrency = (totals: Record<string, number>) => {
        const nonZero = currencies.filter((cur) => (totals[cur] ?? 0) !== 0);
        const list = nonZero.length > 0 ? nonZero : [currencies[0] ?? organization.baseCurrency];
        return list.map((cur) => formatCurrency(totals[cur] ?? 0, cur)).join(' + ');
    };

    const contractTotals = useMemo(
        () => sumByCurrency((s) => s.project.contractValueNet),
        [summaries, currencies],
    );

    const invoicedTotals = useMemo(
        () => sumByCurrency((s) => s.invoicedNet),
        [summaries, currencies],
    );

    const knownCostTotals = useMemo(
        () => sumByCurrency((s) => s.totalKnownCostNet),
        [summaries, currencies],
    );

    const unbilledTotals = useMemo(
        () => sumByCurrency((s) => s.unbilledEstimatedNet),
        [summaries, currencies],
    );

    const totalUnbilledHours = useMemo(
        () => summaries.reduce((sum, s) => sum + s.unbilledApprovedHours, 0),
        [summaries],
    );

    const totalMissingCostHours = useMemo(
        () => summaries.reduce((sum, s) => sum + s.hoursWithMissingCostRate, 0),
        [summaries],
    );

    const openExceptions = useMemo(
        () => exceptions.filter((e) => e.status === 'open' || e.status === 'acknowledged'),
        [exceptions],
    );

    const orphanCosts = useMemo(
        () => costEntries.filter((c) => c.projectCode === null),
        [costEntries],
    );

    const activeProjectsCount = useMemo(
        () => summaries.filter((s) => s.project.status === 'Active').length,
        [summaries],
    );

    const lowMarginProjectsCount = useMemo(
        () => summaries.filter((s) => s.isBelowTargetMargin).length,
        [summaries],
    );

    const unbilledProvenance = useMemo(() => {
        const firstUnbilled = timeEntries.find(
            (te) => te.approvalStatus === 'approved' && te.billable && te.invoicedLineId === null,
        );
        return (
            firstUnbilled?.provenance ?? {
                importBatchId: 'IMP-2026-014',
                fileName: 'subpro_export_2026_w49.csv',
                rowNumber: 14,
                externalRef: 'TS-4410',
                mappingTemplateName: 'SubPRO Heti Munkaidő Export',
                importedAt: '2026-12-08 08:15',
            }
        );
    }, [timeEntries]);

    const invoiceProvenance = useMemo(() => {
        return (
            invoiceLines[0]?.provenance ?? {
                importBatchId: 'IMP-2026-015',
                fileName: 'szamlazo_kimeno_2026_12.csv',
                rowNumber: 3,
                externalRef: 'SZLA-2026-0412',
                mappingTemplateName: 'Számlázó Export (Kimenő/Bejövő)',
                importedAt: '2026-12-09 14:20',
            }
        );
    }, [invoiceLines]);

    const orphanProvenance = useMemo(() => {
        return (
            orphanCosts[0]?.provenance ?? {
                importBatchId: 'IMP-2026-016',
                fileName: 'koltseg_bizonylatok_dec.csv',
                rowNumber: 19,
                externalRef: 'KTG-9910',
                mappingTemplateName: 'Költség és Alvállalkozói Sablon',
                importedAt: '2026-12-10 10:05',
            }
        );
    }, [orphanCosts]);

    const latestImport = importBatches[0] ?? null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.dashboard.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                {t.dashboard.heading}
                            </h1>
                            {isLiveDatabase ? (
                                <Badge
                                    variant="outline"
                                    className="gap-1 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                                >
                                    <Database className="size-3" />
                                    PostgreSQL Live
                                </Badge>
                            ) : (
                                <Badge variant="secondary" className="font-mono text-xs">
                                    {t.common.demoBadge}
                                </Badge>
                            )}
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {organization.name} • {t.common.currencyLabel}: {currencies.join(' & ')}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                            {t.dashboard.revenueBaseLabel}:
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

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Link href="/projects" className="group block">
                        <Card className="h-full transition group-hover:border-primary/50">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiActiveProjects}
                                </CardTitle>
                                <FolderKanban className="size-4 text-primary" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">
                                    {formatNumber(activeProjectsCount, 0)} /{' '}
                                    {formatNumber(summaries.length, 0)}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.dashboard.kpiActiveProjectsSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                {t.dashboard.kpiContractNet}
                            </CardTitle>
                            <Wallet className="size-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold">
                                {formatMultiCurrency(contractTotals)}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t.dashboard.kpiContractNetSub}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                {t.dashboard.kpiInvoicedNet}
                            </CardTitle>
                            <SourceTraceButton
                                metricTitle={t.dashboard.kpiInvoicedNet}
                                metricValue={formatMultiCurrency(invoicedTotals)}
                                provenance={invoiceProvenance}
                            />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold">
                                {formatMultiCurrency(invoicedTotals)}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t.dashboard.kpiInvoicedNetSub}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                {t.dashboard.kpiKnownCost}
                            </CardTitle>
                            <Receipt className="size-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold">
                                {formatMultiCurrency(knownCostTotals)}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {totalMissingCostHours > 0
                                    ? t.dashboard.kpiKnownCostSubIncomplete
                                    : t.dashboard.kpiKnownCostSubComplete}
                            </p>
                        </CardContent>
                    </Card>

                    <Link href="/exceptions?rule=low_margin" className="group block">
                        <Card className="h-full transition group-hover:border-amber-500/60">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiLowMargin}
                                </CardTitle>
                                <TrendingDown className="size-4 text-amber-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold text-amber-600 dark:text-amber-400">
                                    {formatNumber(lowMarginProjectsCount, 0)}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.dashboard.kpiLowMarginSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                {t.dashboard.kpiUnbilledHours}
                            </CardTitle>
                            <SourceTraceButton
                                metricTitle={t.dashboard.kpiUnbilledHours}
                                metricValue={formatMultiCurrency(unbilledTotals)}
                                provenance={unbilledProvenance}
                            />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold text-amber-600 dark:text-amber-400">
                                {formatMultiCurrency(unbilledTotals)}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {formatNumber(totalUnbilledHours, 0)}{' '}
                                {t.dashboard.kpiUnbilledHoursSub}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                {t.dashboard.kpiUnassignedCosts}
                            </CardTitle>
                            <SourceTraceButton
                                metricTitle={t.dashboard.kpiUnassignedCosts}
                                metricValue={
                                    orphanCosts[0]
                                        ? formatCurrency(
                                              orphanCosts[0].netAmount,
                                              orphanCosts[0].currency,
                                          )
                                        : '0'
                                }
                                provenance={orphanProvenance}
                            />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold text-destructive">
                                {orphanCosts[0]
                                    ? formatCurrency(
                                          orphanCosts[0].netAmount,
                                          orphanCosts[0].currency,
                                      )
                                    : formatCurrency(0, organization.baseCurrency)}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {formatNumber(orphanCosts.length, 0)}{' '}
                                {t.dashboard.kpiUnassignedCostsSub}
                            </p>
                        </CardContent>
                    </Card>

                    <Link href="/exceptions" className="group block">
                        <Card className="h-full transition group-hover:border-destructive/60">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiImportExceptions}
                                </CardTitle>
                                <AlertTriangle className="size-4 text-destructive" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold text-destructive">
                                    {formatNumber(openExceptions.length, 0)} /{' '}
                                    {formatNumber(exceptions.length, 0)}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.dashboard.kpiImportExceptionsSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {(totalMissingCostHours > 0 || orphanCosts.length > 0) && (
                    <div className="grid gap-3 md:grid-cols-2">
                        {totalMissingCostHours > 0 && (
                            <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm">
                                <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                                <div className="flex-1">
                                    <div className="font-semibold text-amber-800 dark:text-amber-300">
                                        {t.dashboard.missingRateBadge}
                                    </div>
                                    <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">
                                        {formatNumber(totalMissingCostHours, 0)}{' '}
                                        {t.dashboard.kpiKnownCostSubIncomplete}
                                    </p>
                                </div>
                                <Button asChild size="sm" variant="outline">
                                    <Link href="/exceptions?rule=missing_cost_rate">
                                        {t.common.details}
                                    </Link>
                                </Button>
                            </div>
                        )}

                        {orphanCosts.length > 0 && (
                            <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-3.5 text-sm">
                                <FileWarning className="mt-0.5 size-5 shrink-0 text-destructive" />
                                <div className="flex-1">
                                    <div className="font-semibold text-destructive">
                                        {t.dashboard.kpiUnassignedCosts}
                                    </div>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {formatNumber(orphanCosts.length, 0)}{' '}
                                        {t.dashboard.kpiUnassignedCostsSub}
                                    </p>
                                </div>
                                <Button asChild size="sm" variant="outline">
                                    <Link href="/exceptions?rule=unassigned_cost">
                                        {t.common.details}
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="text-base">{t.dashboard.tableTitle}</CardTitle>
                            <CardDescription>
                                {t.dashboard.tableSubtitlePrefix}:{' '}
                                <span className="font-medium text-foreground">
                                    {revenueBase === 'invoiced_net'
                                        ? t.dashboard.invoicedNetOption
                                        : t.dashboard.contractNetOption}
                                </span>{' '}
                                – {t.dashboard.tableSubtitleHint}
                            </CardDescription>
                        </div>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/projects">
                                {t.dashboard.allProjectsBtn}
                                <ArrowUpRight className="ml-1 size-3.5" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs text-muted-foreground">
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.dashboard.colProject}
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.dashboard.colStatus}
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            {t.dashboard.colContractNet}
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            {t.dashboard.colInvoicedNet}
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            {t.dashboard.colKnownCost}
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            {t.dashboard.colMarginTarget}
                                        </th>
                                        <th className="pb-3 text-right font-medium">
                                            {t.dashboard.colExceptions}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {summaries.map((s) => (
                                        <tr
                                            key={s.project.id}
                                            className="group hover:bg-muted/40"
                                        >
                                            <td className="py-3 pr-4">
                                                <Link
                                                    href={`/projects/${s.project.code}`}
                                                    className="font-medium text-foreground group-hover:text-primary group-hover:underline"
                                                >
                                                    <span className="mr-1.5 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                                                        {s.project.code}
                                                    </span>
                                                    {s.project.name}
                                                </Link>
                                                <div className="mt-0.5 text-xs text-muted-foreground">
                                                    {s.project.clientName} ({s.project.countryCode})
                                                </div>
                                            </td>
                                            <td className="py-3 pr-4">
                                                <Badge
                                                    variant={
                                                        s.project.status === 'Active'
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {s.project.status}
                                                </Badge>
                                            </td>
                                            <td className="py-3 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    s.project.contractValueNet,
                                                    s.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3 pr-4 text-right font-mono font-medium">
                                                <div>
                                                    {formatCurrency(
                                                        s.invoicedNet,
                                                        s.project.currency,
                                                    )}
                                                </div>
                                                {s.unbilledApprovedHours > 0 && (
                                                    <div className="text-[11px] text-amber-600 dark:text-amber-400">
                                                        +
                                                        {formatNumber(
                                                            s.unbilledApprovedHours,
                                                            0,
                                                        )}{' '}
                                                        {t.dashboard.unbilledHoursSuffix}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3 pr-4 text-right font-mono">
                                                <div>
                                                    {formatCurrency(
                                                        s.totalKnownCostNet,
                                                        s.project.currency,
                                                    )}
                                                </div>
                                                {s.hasIncompleteCostData && (
                                                    <span className="text-[11px] text-amber-600 dark:text-amber-400">
                                                        {t.dashboard.missingRateBadge}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 pr-4 text-right">
                                                {s.marginPercent !== null ? (
                                                    <div className="inline-flex flex-col items-end">
                                                        <Badge
                                                            variant={
                                                                s.isBelowTargetMargin
                                                                    ? 'destructive'
                                                                    : 'default'
                                                            }
                                                        >
                                                            {formatPercent(s.marginPercent)}
                                                        </Badge>
                                                        <span className="mt-0.5 text-[11px] text-muted-foreground">
                                                            {t.dashboard.targetLabel}:{' '}
                                                            {formatPercent(
                                                                s.project.targetMarginPercent,
                                                            )}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        {t.common.missingData}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 text-right">
                                                {s.openExceptionsCount > 0 ? (
                                                    <Link href={`/projects/${s.project.code}`}>
                                                        <Badge variant="destructive">
                                                            {formatNumber(
                                                                s.openExceptionsCount,
                                                                0,
                                                            )}{' '}
                                                            {t.common.openCount}
                                                        </Badge>
                                                    </Link>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        0
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {latestImport && (
                            <div className="mt-4 rounded-lg bg-muted/50 px-3.5 py-2.5 text-xs text-muted-foreground">
                                {latestImport.id} • {latestImport.fileName} (
                                {formatNumber(latestImport.importedRows, 0)}/
                                {formatNumber(latestImport.totalRows, 0)})
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="flex items-start gap-2.5 rounded-lg border bg-muted/40 p-3.5 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p>{t.dashboard.fiscalDisclaimer}</p>
                </div>
            </div>
        </AppLayout>
    );
}
