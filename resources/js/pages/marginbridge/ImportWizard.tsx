import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    FileSpreadsheet,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DEMO_MAPPING_TEMPLATES } from '@/data/mockMarginBridgeData';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { DemoImportBatch } from '@/types/marginbridge';

type WizardImportType = DemoImportBatch['importType'];

const SAMPLE_FILES: Record<
    WizardImportType,
    { fileName: string; totalRows: number; warnings: number; duplicates: number }
> = {
    timesheets: {
        fileName: 'timesheets_2026_05_sample.csv',
        totalRows: 48,
        warnings: 1,
        duplicates: 1,
    },
    invoices: {
        fileName: 'outgoing_invoices_2026_05_sample.xlsx',
        totalRows: 14,
        warnings: 0,
        duplicates: 0,
    },
    costs: {
        fileName: 'project_costs_2026_05_sample.csv',
        totalRows: 22,
        warnings: 1,
        duplicates: 0,
    },
};

export default function ImportWizard() {
    const { t, formatNumber } = useI18n();
    const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
    const [selectedType, setSelectedType] = useState<WizardImportType>('timesheets');
    const [isConfirmed, setIsConfirmed] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.imports, href: '/imports' },
        { title: t.imports.wizardHeading, href: '/imports/wizard' },
    ];

    const activeTemplate = useMemo(
        () =>
            DEMO_MAPPING_TEMPLATES.find((tpl) => tpl.importType === selectedType) ??
            DEMO_MAPPING_TEMPLATES[0],
        [selectedType],
    );

    const sampleMeta = SAMPLE_FILES[selectedType];

    const steps = [
        { num: 1 as const, label: t.imports.step1Title },
        { num: 2 as const, label: t.imports.step2Title },
        { num: 3 as const, label: t.imports.step3Title },
        { num: 4 as const, label: t.imports.step4Title },
    ];

    const handleTypeChange = (nextType: WizardImportType) => {
        setSelectedType(nextType);
        setIsConfirmed(false);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.imports.wizardPageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <Link
                        href="/imports"
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-3.5" />
                        {t.imports.backToImportsBtn}
                    </Link>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight">
                        {t.imports.wizardHeading}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t.imports.wizardSubtitle}
                    </p>
                </div>

                {/* Lépésjelző sáv */}
                <div className="grid gap-2 sm:grid-cols-4">
                    {steps.map((s) => (
                        <button
                            key={s.num}
                            type="button"
                            onClick={() => setStep(s.num)}
                            className={`rounded-lg border p-3 text-left text-xs font-medium transition ${
                                step === s.num
                                    ? 'border-primary bg-primary/10 text-primary'
                                    : step > s.num
                                      ? 'border-emerald-500/40 bg-emerald-500/5 text-foreground'
                                      : 'bg-card text-muted-foreground'
                            }`}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>

                {/* 1. LÉPÉS: Kategória és mintafájl */}
                {step === 1 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">{t.imports.step1Title}</CardTitle>
                            <CardDescription>{t.common.demoBadge}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    {t.imports.selectCategoryLabel}
                                </label>
                                <div className="grid gap-3 sm:grid-cols-3">
                                    {(
                                        [
                                            {
                                                key: 'timesheets',
                                                label: t.imports.typeTimesheets,
                                            },
                                            {
                                                key: 'invoices',
                                                label: t.imports.typeInvoices,
                                            },
                                            {
                                                key: 'costs',
                                                label: t.imports.typeCosts,
                                            },
                                        ] as const
                                    ).map((cat) => (
                                        <button
                                            key={cat.key}
                                            type="button"
                                            onClick={() => handleTypeChange(cat.key)}
                                            className={`flex items-center justify-between rounded-lg border p-4 text-left text-sm font-medium transition ${
                                                selectedType === cat.key
                                                    ? 'border-primary bg-primary/10 text-primary'
                                                    : 'hover:bg-muted/40'
                                            }`}
                                        >
                                            <span>{cat.label}</span>
                                            <Badge variant="outline" className="font-mono text-xs">
                                                CSV/XLSX
                                            </Badge>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid gap-4 rounded-lg border bg-muted/30 p-4 sm:grid-cols-2">
                                <div>
                                    <div className="text-xs text-muted-foreground">
                                        {t.imports.selectSampleFileLabel}
                                    </div>
                                    <div className="mt-1 flex items-center gap-2 font-mono text-sm font-medium">
                                        <FileSpreadsheet className="size-4 text-primary" />
                                        {sampleMeta.fileName} (
                                        {formatNumber(sampleMeta.totalRows, 0)}{' '}
                                        {t.common.rowsCount})
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">
                                        {t.imports.selectTemplateLabel}
                                    </div>
                                    <div className="mt-1 text-sm font-medium">
                                        {activeTemplate.name}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 2. LÉPÉS: Oszlopleképezés */}
                {step === 2 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {t.imports.mappingPreviewTitle}
                            </CardTitle>
                            <CardDescription>
                                {activeTemplate.name} ({activeTemplate.sourceSystemHint})
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b text-xs text-muted-foreground">
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.imports.sourceColumnHeader}
                                            </th>
                                            <th className="pb-3 font-medium">
                                                {t.imports.targetFieldHeader}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {Object.entries(activeTemplate.columnMap).map(
                                            ([sourceCol, targetField]) => (
                                                <tr key={sourceCol}>
                                                    <td className="py-3 pr-4 font-mono text-xs font-medium">
                                                        {sourceCol}
                                                    </td>
                                                    <td className="py-3">
                                                        <Badge
                                                            variant="secondary"
                                                            className="font-mono text-xs"
                                                        >
                                                            {targetField}
                                                        </Badge>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 3. LÉPÉS: Validáció és duplikáció-ellenőrzés */}
                {step === 3 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">
                                {t.imports.validationSummaryTitle}
                            </CardTitle>
                            <CardDescription>{sampleMeta.fileName}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="rounded-lg border p-4">
                                    <div className="text-xs text-muted-foreground">
                                        {t.imports.validRowsLabel}
                                    </div>
                                    <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                        {formatNumber(
                                            sampleMeta.totalRows -
                                                sampleMeta.warnings -
                                                sampleMeta.duplicates,
                                            0,
                                        )}
                                    </div>
                                </div>
                                <div className="rounded-lg border p-4">
                                    <div className="text-xs text-muted-foreground">
                                        {t.imports.warningRowsLabel}
                                    </div>
                                    <div className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
                                        {formatNumber(sampleMeta.warnings, 0)}
                                    </div>
                                </div>
                                <div className="rounded-lg border p-4">
                                    <div className="text-xs text-muted-foreground">
                                        {t.imports.duplicateSuspectsLabel}
                                    </div>
                                    <div className="mt-1 text-2xl font-bold text-destructive">
                                        {formatNumber(sampleMeta.duplicates, 0)}
                                    </div>
                                </div>
                            </div>

                            {(sampleMeta.warnings > 0 || sampleMeta.duplicates > 0) && (
                                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
                                    <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
                                        <AlertTriangle className="size-4" />
                                        {t.imports.sampleIssuesTitle}
                                    </div>
                                    <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-muted-foreground">
                                        {selectedType === 'timesheets' && (
                                            <>
                                                <li>
                                                    Row #21: WRK-04 (DE-2026-04) – missing
                                                    internal_cost_rate (kept as NULL, not 0)
                                                </li>
                                                <li>
                                                    Row #44: WRK-02 (AT-2026-01, 2026-04-18, 8.0h)
                                                    – duplicate key detected
                                                </li>
                                            </>
                                        )}
                                        {selectedType === 'costs' && (
                                            <li>
                                                Row #14: PRJ-999 – unknown project_code (routed to
                                                unassigned_cost exception queue)
                                            </li>
                                        )}
                                    </ul>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* 4. LÉPÉS: Jóváhagyás */}
                {step === 4 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">{t.imports.step4Title}</CardTitle>
                            <CardDescription>{sampleMeta.fileName}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isConfirmed ? (
                                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4">
                                    <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
                                        <CheckCircle2 className="size-5" />
                                        {t.imports.importSuccessTitle}
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {t.imports.importSuccessDesc}
                                    </p>
                                    <div className="mt-4">
                                        <Button asChild size="sm">
                                            <Link href="/imports">
                                                {t.imports.backToImportsBtn}
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-muted/30 p-4">
                                    <div className="text-sm">
                                        <span className="font-mono font-semibold">
                                            {sampleMeta.fileName}
                                        </span>{' '}
                                        ({formatNumber(sampleMeta.totalRows, 0)}{' '}
                                        {t.common.rowsCount})
                                    </div>
                                    <Button type="button" onClick={() => setIsConfirmed(true)}>
                                        {t.imports.confirmImportBtn}
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Lépésváltó gombok */}
                <div className="flex items-center justify-between">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={step === 1}
                        onClick={() =>
                            setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : prev))
                        }
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        {t.imports.prevStepBtn}
                    </Button>

                    {step < 4 && (
                        <Button
                            type="button"
                            onClick={() =>
                                setStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : prev))
                            }
                        >
                            {t.imports.nextStepBtn}
                            <ArrowRight className="ml-2 size-4" />
                        </Button>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}