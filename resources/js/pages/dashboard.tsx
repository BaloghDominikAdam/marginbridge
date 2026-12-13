import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowUpRight,
    Clock,
    FileWarning,
    FolderKanban,
    Info,
    Receipt,
    TrendingDown,
    Wallet,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DEMO_COST_ENTRIES,
    DEMO_EXCEPTIONS,
    DEMO_IMPORT_BATCHES,
    DEMO_ORGANIZATION,
    getPortfolioSummaries,
} from '@/data/mockMarginBridgeData';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { CurrencyCode } from '@/types/marginbridge';

export default function Dashboard() {
    const { t, formatCurrency, formatNumber, formatPercent } = useI18n();
    const [revenueBase, setRevenueBase] = useState<'invoiced_net' | 'contract_net'>('invoiced_net');

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t.nav.dashboard,
            href: '/dashboard',
        },
    ];

    const summaries = useMemo(() => getPortfolioSummaries(revenueBase), [revenueBase]);

    const metrics = useMemo(() => {
        const sumByCurrency = (
            items: { currency: CurrencyCode; amount: number }[],
        ): Record<CurrencyCode, number> => {
            return items.reduce(
                (acc, item) => {
                    acc[item.currency] = (acc[item.currency] ?? 0) + item.amount;
                    return acc;
                },
                { EUR: 0, HUF: 0 } as Record<CurrencyCode, number>,
            );
        };

        const activeProjects = summaries.filter((s) => s.project.status === 'Active').length;

        const contractByCurrency = sumByCurrency(
            summaries.map((s) => ({
                currency: s.project.currency,
                amount: s.project.contractValueNet ?? 0,
            })),
        );

        const invoicedByCurrency = sumByCurrency(
            summaries.map((s) => ({
                currency: s.project.currency,
                amount: s.invoicedNet,
            })),
        );

        const knownCostByCurrency = sumByCurrency(
            summaries.map((s) => ({
                currency: s.project.currency,
                amount: s.totalKnownCostNet,
            })),
        );

        const unbilledByCurrency = sumByCurrency(
            summaries.map((s) => ({
                currency: s.project.currency,
                amount: s.unbilledEstimatedNet,
            })),
        );

        const unassignedCosts = DEMO_COST_ENTRIES.filter((c) => c.projectCode === null);
        const unassignedByCurrency = sumByCurrency(
            unassignedCosts.map((c) => ({
                currency: c.currency,
                amount: c.netAmount ?? 0,
            })),
        );

        const hasAnyIncompleteCost = summaries.some((s) => s.hasIncompleteCostData);
        const lowMarginProjects = summaries.filter((s) => s.isBelowTargetMargin).length;
        const totalUnbilledHours = summaries.reduce((sum, s) => sum + s.unbilledApprovedHours, 0);
        const unassignedCostsCount = unassignedCosts.length;
        const importErrorsCount = DEMO_IMPORT_BATCHES.reduce((sum, b) => sum + b.errorRows, 0);
        const openExceptionsCount = DEMO_EXCEPTIONS.filter(
            (e) => e.status === 'open' || e.status === 'acknowledged',
        ).length;

        return {
            activeProjects,
            contractByCurrency,
            invoicedByCurrency,
            knownCostByCurrency,
            unbilledByCurrency,
            unassignedByCurrency,
            hasAnyIncompleteCost,
            lowMarginProjects,
            totalUnbilledHours,
            unassignedCostsCount,
            importErrorsCount,
            openExceptionsCount,
        };
    }, [summaries]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.dashboard.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Fejléc és bevételi bázis váltó */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                {t.dashboard.heading}
                            </h1>
                            <Badge variant="secondary">{t.common.demoBadge}</Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {DEMO_ORGANIZATION.name} • {t.common.currencyLabel}: EUR &amp; HUF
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

                {/* 8 kattintható KPI kártya */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Link href="/projects?status=Active" className="block transition hover:opacity-90">
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiActiveProjects}
                                </CardTitle>
                                <FolderKanban className="size-4 text-primary" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {formatNumber(metrics.activeProjects, 0)} /{' '}
                                    {formatNumber(summaries.length, 0)}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.dashboard.kpiActiveProjectsSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/projects" className="block transition hover:opacity-90">
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiContractNet}
                                </CardTitle>
                                <Wallet className="size-4 text-primary" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">
                                    {formatCurrency(metrics.contractByCurrency.EUR, 'EUR')}
                                </div>
                                <div className="text-sm font-semibold text-muted-foreground">
                                    + {formatCurrency(metrics.contractByCurrency.HUF, 'HUF')}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.dashboard.kpiContractNetSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/reports" className="block transition hover:opacity-90">
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiInvoicedNet}
                                </CardTitle>
                                <Receipt className="size-4 text-primary" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">
                                    {formatCurrency(metrics.invoicedByCurrency.EUR, 'EUR')}
                                </div>
                                <div className="text-sm font-semibold text-muted-foreground">
                                    + {formatCurrency(metrics.invoicedByCurrency.HUF, 'HUF')}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.dashboard.kpiInvoicedNetSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/projects" className="block transition hover:opacity-90">
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiKnownCost}
                                </CardTitle>
                                <AlertCircle className="size-4 text-amber-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold">
                                    {formatCurrency(metrics.knownCostByCurrency.EUR, 'EUR')}
                                </div>
                                <div className="text-sm font-semibold text-muted-foreground">
                                    + {formatCurrency(metrics.knownCostByCurrency.HUF, 'HUF')}
                                </div>
                                <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                                    {metrics.hasAnyIncompleteCost
                                        ? t.dashboard.kpiKnownCostIncomplete
                                        : t.dashboard.kpiKnownCostComplete}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/projects?margin=low" className="block transition hover:opacity-90">
                        <Card className="h-full border-amber-500/40">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiLowMargin}
                                </CardTitle>
                                <TrendingDown className="size-4 text-amber-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                    {formatNumber(metrics.lowMarginProjects, 0)}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.dashboard.kpiLowMarginSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link
                        href="/exceptions?rule=unbilled_approved_hours"
                        className="block transition hover:opacity-90"
                    >
                        <Card className="h-full border-destructive/40">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiUnbilledHours}
                                </CardTitle>
                                <Clock className="size-4 text-destructive" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold text-destructive">
                                    {formatCurrency(metrics.unbilledByCurrency.EUR, 'EUR')}
                                </div>
                                {metrics.unbilledByCurrency.HUF > 0 && (
                                    <div className="text-sm font-semibold text-destructive/80">
                                        + {formatCurrency(metrics.unbilledByCurrency.HUF, 'HUF')}
                                    </div>
                                )}
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {formatNumber(metrics.totalUnbilledHours, 0)}{' '}
                                    {t.dashboard.kpiUnbilledHoursSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link
                        href="/exceptions?rule=unassigned_cost"
                        className="block transition hover:opacity-90"
                    >
                        <Card className="h-full border-destructive/40">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiUnassignedCosts}
                                </CardTitle>
                                <AlertTriangle className="size-4 text-destructive" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-xl font-bold text-destructive">
                                    {formatCurrency(metrics.unassignedByCurrency.EUR, 'EUR')}
                                </div>
                                {metrics.unassignedByCurrency.HUF > 0 && (
                                    <div className="text-sm font-semibold text-destructive/80">
                                        + {formatCurrency(metrics.unassignedByCurrency.HUF, 'HUF')}
                                    </div>
                                )}
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {formatNumber(metrics.unassignedCostsCount, 0)}{' '}
                                    {t.dashboard.kpiUnassignedCostsSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/imports" className="block transition hover:opacity-90">
                        <Card className="h-full">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-xs font-medium text-muted-foreground">
                                    {t.dashboard.kpiImportErrors}
                                </CardTitle>
                                <FileWarning className="size-4 text-primary" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {formatNumber(metrics.importErrorsCount, 0)} /{' '}
                                    {formatNumber(metrics.openExceptionsCount, 0)}
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.dashboard.kpiImportErrorsSub}
                                </p>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {/* Projektek összesítő táblázata */}
                <Card>
                    <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                            <CardTitle className="text-base">{t.dashboard.tableTitle}</CardTitle>
                            <CardDescription>
                                {t.dashboard.tableDescPrefix}{' '}
                                <span className="font-medium text-foreground">
                                    {revenueBase === 'invoiced_net'
                                        ? t.dashboard.invoicedNetOption
                                        : t.dashboard.contractNetOption}
                                </span>{' '}
                                {t.dashboard.tableDescSuffix}
                            </CardDescription>
                        </div>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/projects">
                                {t.dashboard.allProjectsBtn}
                                <ArrowUpRight className="ml-1.5 size-4" />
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
                                    {summaries.map((item) => (
                                        <tr
                                            key={item.project.id}
                                            className="transition hover:bg-muted/40"
                                        >
                                            <td className="py-3.5 pr-4">
                                                <Link
                                                    href={`/projects/${item.project.code}`}
                                                    className="font-medium text-primary hover:underline"
                                                >
                                                    {item.project.code}
                                                </Link>
                                                <div className="font-medium">{item.project.name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {item.project.clientName} ({item.project.countryCode})
                                                </div>
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <Badge
                                                    variant={
                                                        item.project.status === 'Active'
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {item.project.status}
                                                </Badge>
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    item.project.contractValueNet,
                                                    item.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    item.invoicedNet,
                                                    item.project.currency,
                                                )}
                                                {item.unbilledApprovedHours > 0 && (
                                                    <div className="text-[11px] text-amber-600 dark:text-amber-400">
                                                        +{formatNumber(item.unbilledApprovedHours, 0)}{' '}
                                                        {t.dashboard.unbilledHoursInline}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                <div>
                                                    {formatCurrency(
                                                        item.totalKnownCostNet,
                                                        item.project.currency,
                                                    )}
                                                </div>
                                                {item.hasIncompleteCostData && (
                                                    <Badge
                                                        variant="outline"
                                                        className="mt-1 border-amber-500/50 text-[10px] text-amber-600 dark:text-amber-400"
                                                    >
                                                        {t.dashboard.missingCostRateBadge}
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right">
                                                {item.marginPercent === null ? (
                                                    <span className="text-xs text-muted-foreground">
                                                        {t.common.notCalculable}
                                                    </span>
                                                ) : (
                                                    <div className="flex flex-col items-end">
                                                        <span
                                                            className={`font-mono font-semibold ${
                                                                item.isBelowTargetMargin
                                                                    ? 'text-destructive'
                                                                    : 'text-emerald-600 dark:text-emerald-400'
                                                            }`}
                                                        >
                                                            {formatPercent(item.marginPercent)}
                                                        </span>
                                                        <span className="text-[11px] text-muted-foreground">
                                                            {t.dashboard.targetLabel}:{' '}
                                                            {formatPercent(
                                                                item.project.targetMarginPercent,
                                                            )}
                                                        </span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3.5 text-right">
                                                {item.openExceptionsCount > 0 ? (
                                                    <Badge variant="destructive">
                                                        {formatNumber(item.openExceptionsCount, 0)}{' '}
                                                        {t.common.openCount}
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline">
                                                        {t.common.okStatus}
                                                    </Badge>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Operatív kontrolling jogi/módszertani lábjegyzet */}
                <div className="flex items-start gap-2 rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p>{t.dashboard.fiscalDisclaimer}</p>
                </div>
            </div>
        </AppLayout>
    );
}