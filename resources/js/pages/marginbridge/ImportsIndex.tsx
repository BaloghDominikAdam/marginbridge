import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2,
    FileSpreadsheet,
    Layers,
    Plus,
    ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useMarginBridgeWorkspace } from '@/hooks/useMarginBridgeWorkspace';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export default function ImportsIndex() {
    const { t, formatNumber } = useI18n();
    const { importBatches, mappingTemplates, flashStatus } = useMarginBridgeWorkspace();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.imports, href: '/imports' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.imports.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{t.imports.heading}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t.imports.subtitle}</p>
                    </div>

                    <Button asChild>
                        <Link href="/imports/wizard">
                            <Plus className="mr-1.5 size-4" />
                            {t.imports.startWizardBtn}
                        </Link>
                    </Button>
                </div>

                {flashStatus && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flashStatus}</span>
                    </div>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <FileSpreadsheet className="size-4 text-primary" />
                            Import kötegek ({formatNumber(importBatches.length, 0)})
                        </CardTitle>
                        <CardDescription>
                            Feltöltött és validált CSV adatkötegek auditálható előzményei
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs text-muted-foreground">
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.imports.colBatchId}
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.imports.colType}
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.imports.colFileName} / {t.imports.colTemplate}
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            {t.imports.colSummary}
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            Hibák / Duplikáció
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.imports.colStatus}
                                        </th>
                                        <th className="pb-3 text-right font-medium">
                                            Feltöltő / Időpont
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {importBatches.map((batch) => (
                                        <tr key={batch.id} className="hover:bg-muted/40">
                                            <td className="py-3.5 pr-4 font-mono text-xs font-semibold">
                                                {batch.id}
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <Badge variant="outline">{batch.importType}</Badge>
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <div className="font-medium">{batch.fileName}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {batch.mappingTemplateName}
                                                </div>
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                {formatNumber(batch.importedRows, 0)} /{' '}
                                                {formatNumber(batch.totalRows, 0)}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono text-xs">
                                                <span
                                                    className={
                                                        batch.errorRows > 0
                                                            ? 'font-semibold text-destructive'
                                                            : 'text-muted-foreground'
                                                    }
                                                >
                                                    {formatNumber(batch.errorRows, 0)} hiba
                                                </span>{' '}
                                                •{' '}
                                                <span
                                                    className={
                                                        batch.duplicateSuspects > 0
                                                            ? 'font-semibold text-amber-600'
                                                            : 'text-muted-foreground'
                                                    }
                                                >
                                                    {formatNumber(batch.duplicateSuspects, 0)} dup.
                                                </span>
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <Badge
                                                    variant={
                                                        batch.status === 'completed'
                                                            ? 'default'
                                                            : batch.status ===
                                                                'completed_with_warnings'
                                                              ? 'secondary'
                                                              : 'destructive'
                                                    }
                                                >
                                                    {batch.status}
                                                </Badge>
                                            </td>
                                            <td className="py-3.5 text-right text-xs text-muted-foreground">
                                                <div>{batch.importedBy}</div>
                                                <div>{batch.importedAt}</div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Layers className="size-4 text-primary" />
                            Mentett oszlopleképezési sablonok (
                            {formatNumber(mappingTemplates.length, 0)})
                        </CardTitle>
                        <CardDescription>
                            Újrahasználható CSV fejléc-hozzárendelések forrásrendszerekhez
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-3">
                        {mappingTemplates.map((tpl) => (
                            <div
                                key={tpl.id}
                                className="flex flex-col justify-between rounded-lg border p-4"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge variant="secondary">{tpl.importType}</Badge>
                                        <span className="text-xs text-muted-foreground">
                                            {tpl.sourceSystemHint}
                                        </span>
                                    </div>
                                    <h3 className="mt-2 font-semibold">{tpl.name}</h3>
                                    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                                        {Object.entries(tpl.columnMap)
                                            .slice(0, 5)
                                            .map(([canonical, source]) => (
                                                <div
                                                    key={canonical}
                                                    className="flex items-center justify-between font-mono"
                                                >
                                                    <span>{canonical}</span>
                                                    <span className="text-foreground">
                                                        ← {String(source)}
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                                    <ShieldCheck className="size-3.5" />
                                    <span>PostgreSQL sablon aktív</span>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
