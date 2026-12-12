import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, FileUp, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DEMO_IMPORT_BATCHES } from '@/data/mockMarginBridgeData';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { DemoImportBatch } from '@/types/marginbridge';

export default function ImportsIndex() {
    const { t, formatNumber, formatDate } = useI18n();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.imports, href: '/imports' },
    ];

    const getImportTypeLabel = (type: DemoImportBatch['importType']) => {
        switch (type) {
            case 'timesheets':
                return t.imports.typeTimesheets;
            case 'invoices':
                return t.imports.typeInvoices;
            case 'costs':
                return t.imports.typeCosts;
        }
    };

    const renderStatusBadge = (status: DemoImportBatch['status']) => {
        switch (status) {
            case 'completed':
                return (
                    <Badge variant="default" className="gap-1">
                        <CheckCircle2 className="size-3" />
                        {t.imports.statusCompleted}
                    </Badge>
                );
            case 'completed_with_warnings':
                return (
                    <Badge
                        variant="outline"
                        className="gap-1 border-amber-500/50 text-amber-600 dark:text-amber-400"
                    >
                        <AlertTriangle className="size-3" />
                        {t.imports.statusWarning}
                    </Badge>
                );
            case 'failed':
                return (
                    <Badge variant="destructive" className="gap-1">
                        <XCircle className="size-3" />
                        {t.imports.statusFailed}
                    </Badge>
                );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.imports.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{t.imports.heading}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t.imports.subtitle}
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/imports/wizard">
                            <FileUp className="mr-2 size-4" />
                            {t.imports.startWizardBtn}
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">
                            {t.nav.imports} ({formatNumber(DEMO_IMPORT_BATCHES.length, 0)})
                        </CardTitle>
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
                                            {t.imports.colFileName}
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.imports.colTemplate}
                                        </th>
                                        <th className="pb-3 pr-4 text-right font-medium">
                                            {t.imports.colSummary}
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.imports.colStatus}
                                        </th>
                                        <th className="pb-3 text-right font-medium">
                                            {t.imports.colImportedBy}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {DEMO_IMPORT_BATCHES.map((batch) => (
                                        <tr key={batch.id} className="transition hover:bg-muted/40">
                                            <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-primary">
                                                {batch.id}
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <Badge variant="outline">
                                                    {getImportTypeLabel(batch.importType)}
                                                </Badge>
                                            </td>
                                            <td className="py-3.5 pr-4 font-mono text-xs">
                                                {batch.fileName}
                                            </td>
                                            <td className="py-3.5 pr-4 text-xs text-muted-foreground">
                                                {batch.mappingTemplateName}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono text-xs">
                                                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                                    {formatNumber(batch.importedRows, 0)}
                                                </span>{' '}
                                                /{' '}
                                                <span
                                                    className={
                                                        batch.errorRows > 0
                                                            ? 'font-semibold text-destructive'
                                                            : 'text-muted-foreground'
                                                    }
                                                >
                                                    {formatNumber(batch.errorRows, 0)}
                                                </span>{' '}
                                                /{' '}
                                                <span
                                                    className={
                                                        batch.duplicateSuspects > 0
                                                            ? 'font-semibold text-amber-600 dark:text-amber-400'
                                                            : 'text-muted-foreground'
                                                    }
                                                >
                                                    {formatNumber(batch.duplicateSuspects, 0)}
                                                </span>
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                {renderStatusBadge(batch.status)}
                                            </td>
                                            <td className="py-3.5 text-right text-xs">
                                                <div>{batch.importedBy}</div>
                                                <div className="text-muted-foreground">
                                                    {formatDate(batch.importedAt)}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}