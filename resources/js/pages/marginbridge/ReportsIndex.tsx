import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, Download, FileText, Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DEMO_ORGANIZATION, getPortfolioSummaries } from '@/data/mockMarginBridgeData';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

function sanitizeCsvCell(value: string): string {
    const trimmed = value.replace(/"/g, '""');
    if (/^[=+\-@\t\r]/.test(trimmed)) {
        return `"'${trimmed}"`;
    }
    return `"${trimmed}"`;
}

export default function ReportsIndex() {
    const { locale, t, formatCurrency, formatNumber, formatPercent } = useI18n();
    const [exportNotice, setExportNotice] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.reports, href: '/reports' },
    ];

    const summaries = useMemo(() => getPortfolioSummaries('invoiced_net'), []);

    const handleCsvExport = () => {
        const separator = locale === 'en' ? ',' : ';';
        const headers = [
            t.projects.colCodeProject,
            t.projectDetail.clientLabel,
            t.common.currencyLabel,
            t.dashboard.colContractNet,
            t.dashboard.colInvoicedNet,
            t.dashboard.colKnownCost,
            t.dashboard.kpiUnbilledHours,
            t.projects.colMargin,
        ];

        const rows = summaries.map((item) => [
            `${item.project.code} - ${item.project.name}`,
            item.project.clientName,
            item.project.currency,
            formatCurrency(item.project.contractValueNet, item.project.currency),
            formatCurrency(item.invoicedNet, item.project.currency),
            formatCurrency(item.totalKnownCostNet, item.project.currency),
            formatCurrency(item.unbilledEstimatedNet, item.project.currency),
            formatPercent(item.marginPercent),
        ]);

        const csvContent =
            '\uFEFF' +
            [headers, ...rows]
                .map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(separator))
                .join('\r\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `marginbridge_report_${locale}_2026.csv`;
        link.click();
        URL.revokeObjectURL(url);
        setExportNotice(true);
    };

    const handlePdfDemo = () => {
        setExportNotice(true);
        if (typeof window !== 'undefined') {
            window.print();
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.reports.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight">
                                {t.reports.heading}
                            </h1>
                            <Badge variant="outline" className="uppercase">
                                {locale}
                            </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{t.reports.subtitle}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button type="button" variant="outline" onClick={handleCsvExport}>
                            <Download className="mr-2 size-4" />
                            {t.reports.exportCsvBtn}
                        </Button>
                        <Button type="button" onClick={handlePdfDemo}>
                            <FileText className="mr-2 size-4" />
                            {t.reports.exportPdfBtn}
                        </Button>
                    </div>
                </div>

                {exportNotice && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{t.reports.exportDemoNotice}</span>
                    </div>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            {t.reports.portfolioSummaryTitle} ({DEMO_ORGANIZATION.name})
                        </CardTitle>
                        <CardDescription>{t.reports.portfolioSummaryDesc}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs text-muted-foreground">
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.dashboard.colProject}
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
                                            {t.dashboard.kpiUnbilledHours}
                                        </th>
                                        <th className="pb-3 text-right font-medium">
                                            {t.projects.colMargin}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {summaries.map((item) => (
                                        <tr key={item.project.id}>
                                            <td className="py-3.5 pr-4">
                                                <Link
                                                    href={`/projects/${item.project.code}`}
                                                    className="font-mono text-xs font-semibold text-primary hover:underline"
                                                >
                                                    {item.project.code}
                                                </Link>
                                                <div className="font-medium">{item.project.name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {item.project.clientName}
                                                </div>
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
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    item.totalKnownCostNet,
                                                    item.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono text-amber-600 dark:text-amber-400">
                                                {formatCurrency(
                                                    item.unbilledEstimatedNet,
                                                    item.project.currency,
                                                )}{' '}
                                                <span className="text-[11px] text-muted-foreground">
                                                    ({formatNumber(item.unbilledApprovedHours, 0)}h)
                                                </span>
                                            </td>
                                            <td className="py-3.5 text-right font-mono font-semibold">
                                                {formatPercent(item.marginPercent)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-start gap-2 rounded-lg border bg-muted/30 p-3.5 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div>
                        <div className="font-semibold text-foreground">
                            {t.reports.accountingDisclaimerTitle}
                        </div>
                        <p className="mt-0.5">{t.reports.accountingDisclaimerBody}</p>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}