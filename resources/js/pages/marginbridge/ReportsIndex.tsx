import { Head } from '@inertiajs/react';
import { Download, FileBarChart2, Info, Printer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useMarginBridgeWorkspace } from '@/hooks/useMarginBridgeWorkspace';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { CurrencyCode } from '@/types/marginbridge';

export default function ReportsIndex() {
    const { t, formatCurrency, formatPercent } = useI18n();
    const { getPortfolio, organization } = useMarginBridgeWorkspace();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.reports, href: '/reports' },
    ];

    const [revenueBase, setRevenueBase] = useState<'invoiced_net' | 'contract_net'>('invoiced_net');
    const summaries = useMemo(() => getPortfolio(revenueBase), [getPortfolio, revenueBase]);

    const currencies = useMemo(() => {
        const set = new Set<CurrencyCode>();
        for (const s of summaries) {
            set.add(s.project.currency);
        }
        return set.size > 0 ? Array.from(set) : [organization.baseCurrency];
    }, [summaries, organization.baseCurrency]);

    const handleExportCsv = () => {
        const header = [
            'Projekt_Kod',
            'Projekt_Nev',
            'Ugyfel',
            'Deviza',
            'Bevetel_Alap_Netto',
            'Ismert_Koltseg_Netto',
            'Szamlazatlan_Ora_Ertek',
            'Fedezet_Netto',
            'Arres_Szazalek',
            'Cel_Arres_Szazalek',
            'Hianyos_Koltsegadat',
        ].join(';');

        const rows = summaries.map((s) =>
            [
                s.project.code,
                `"${s.project.name.replaceAll('"', '""')}"`,
                `"${s.project.clientName.replaceAll('"', '""')}"`,
                s.project.currency,
                s.revenueBaseNet ?? '',
                s.totalKnownCostNet,
                s.unbilledEstimatedNet,
                s.marginNet ?? '',
                s.marginPercent ?? '',
                s.project.targetMarginPercent,
                s.hasIncompleteCostData ? 'IGEN' : 'NEM',
            ].join(';'),
        );

        const blob = new Blob(['\uFEFF' + [header, ...rows].join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `marginbridge_riport_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handlePrintPdf = () => {
        window.print();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.reports.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{t.reports.heading}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {organization.name} • {t.reports.subtitle}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 print:hidden">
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

                        <Button type="button" variant="outline" size="sm" onClick={handleExportCsv}>
                            <Download className="mr-1.5 size-4" />
                            CSV export
                        </Button>

                        <Button type="button" size="sm" onClick={handlePrintPdf}>
                            <Printer className="mr-1.5 size-4" />
                            PDF / Nyomtatás
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    {currencies.map((cur) => {
                        const curItems = summaries.filter((s) => s.project.currency === cur);
                        const revTotal = curItems.reduce(
                            (acc, s) => acc + (s.revenueBaseNet ?? 0),
                            0,
                        );
                        const costTotal = curItems.reduce(
                            (acc, s) => acc + s.totalKnownCostNet,
                            0,
                        );
                        const marginTotal = revTotal - costTotal;
                        const marginPct =
                            revTotal > 0 ? Math.round((marginTotal / revTotal) * 1000) / 10 : null;

                        return (
                            <Card key={cur}>
                                <CardHeader className="pb-2">
                                    <CardTitle className="flex items-center justify-between text-base">
                                        <span>Deviza összesítő: {cur}</span>
                                        <Badge variant="outline">{curItems.length} projekt</Badge>
                                    </CardTitle>
                                    <CardDescription>
                                        Kizárólag {cur} devizanemű projektek összesítve
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid grid-cols-3 gap-2 pt-2 text-sm">
                                    <div>
                                        <div className="text-xs text-muted-foreground">
                                            Bevétel alap
                                        </div>
                                        <div className="font-mono font-semibold">
                                            {formatCurrency(revTotal, cur)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-muted-foreground">
                                            Ismert költség
                                        </div>
                                        <div className="font-mono font-semibold">
                                            {formatCurrency(costTotal, cur)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-muted-foreground">Fedezet</div>
                                        <div className="font-mono font-semibold">
                                            {formatCurrency(marginTotal, cur)}{' '}
                                            {marginPct !== null && `(${formatPercent(marginPct)})`}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <FileBarChart2 className="size-4 text-primary" />
                            Projektszintű árrés- és költségkimutatás
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs text-muted-foreground">
                                        <th className="pb-3 pr-4 font-medium">Projekt</th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            Bevétel alap
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            Bérköltség
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            Alvállalkozó
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            Egyéb költség
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            Fedezet
                                        </th>
                                        <th className="pb-3 text-right font-medium">Árrés %</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {summaries.map((s) => (
                                        <tr key={s.project.id} className="hover:bg-muted/40">
                                            <td className="py-3 pr-4">
                                                <div className="font-mono text-xs font-semibold">
                                                    {s.project.code}
                                                </div>
                                                <div className="font-medium">{s.project.name}</div>
                                            </td>
                                            <td className="py-3 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    s.revenueBaseNet,
                                                    s.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    s.knownLabourCostNet,
                                                    s.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    s.subcontractorCostNet,
                                                    s.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    s.otherDirectCostNet,
                                                    s.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3 pr-4 text-right font-mono font-semibold">
                                                {formatCurrency(s.marginNet, s.project.currency)}
                                            </td>
                                            <td className="py-3 text-right">
                                                {s.marginPercent !== null ? (
                                                    <Badge
                                                        variant={
                                                            s.isBelowTargetMargin
                                                                ? 'destructive'
                                                                : 'default'
                                                        }
                                                    >
                                                        {formatPercent(s.marginPercent)}
                                                    </Badge>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        {t.common.missingData}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Info className="size-3.5 text-primary" />
                    <span>{t.dashboard.fiscalDisclaimer}</span>
                </div>
            </div>
        </AppLayout>
    );
}
