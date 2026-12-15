import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    Download,
    FileSpreadsheet,
    UploadCloud,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useMarginBridgeWorkspace } from '@/hooks/useMarginBridgeWorkspace';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface StagedBatchRow {
    id: string;
    rowNumber: number;
    status: 'valid' | 'warning' | 'error' | 'duplicate_suspect' | string;
    rawPayload: Record<string, string | null>;
    normalizedPayload: Record<string, unknown> | null;
    issues: string[];
}

interface StagedBatch {
    id: string;
    batchCode: string;
    importType: 'timesheets' | 'invoices' | 'costs';
    originalFilename: string;
    mappingTemplateName: string;
    totalRows: number;
    importedRows: number;
    errorRows: number;
    duplicateSuspects: number;
    rows: StagedBatchRow[];
}

interface ImportWizardProps {
    stagedBatch?: StagedBatch | null;
}

const SAMPLE_CSV_CONTENT: Record<'timesheets' | 'invoices' | 'costs', string> = {
    timesheets: [
        'Projekt_ID;Datum;Dolgozo_Kod;Jovahagyott_Ora;Statusz;Szamlazhato;Ugyfel_Oradij_Netto;Belso_Orakoltseg;Deviza;Sor_ID',
        'AT-2026-01;2026-12-12;WRK-104;40;approved;1;55;30;EUR;TS-9001',
        'DE-2026-04;2026-12-12;WRK-112;32;approved;1;58;;EUR;TS-9002',
    ].join('\n'),
    invoices: [
        'Szamlaszam;Irany;Projekt_Hivatkozas;Kelt;Fizetesi_Hatarido;Partner_Nev;Netto_Osszeg;Brutto_Osszeg;Penznem;Fizetesi_Statusz;Kifizetett_Osszeg;Kifizetes_Datuma;Tetel_ID',
        'INV-2026-0499;outgoing;AT-2026-01;2026-12-12;2027-01-11;AlpenBau Logistik GmbH;18500;18500;EUR;unpaid;0;;SZLA-499',
    ].join('\n'),
    costs: [
        'Munkaszam;Teljesites_Datum;Koltsegnem;Szallito_Kod;Megjegyzes;Netto_Ertek;Deviza;Bizonylat_Sor',
        'AT-2026-01;2026-12-11;equipment;SUP-AT-22;Darubérlés kiegészítés;2400;EUR;COST-801',
        'ISMERETLEN-77;2026-12-12;travel;SUP-EU-11;Üzemanyag elszámolás;680;EUR;COST-802',
    ].join('\n'),
};

export default function ImportWizard({ stagedBatch = null }: ImportWizardProps) {
    const { t, formatNumber } = useI18n();
    const { mappingTemplates } = useMarginBridgeWorkspace();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.imports, href: '/imports' },
        { title: t.imports.startWizardBtn, href: '/imports/wizard' },
    ];

    const [skipDuplicates, setSkipDuplicates] = useState(true);
    const [committing, setCommitting] = useState(false);

    const stageForm = useForm<{
        import_type: 'timesheets' | 'invoices' | 'costs';
        mapping_template_id: string;
        file: File | null;
    }>({
        import_type: 'timesheets',
        mapping_template_id: '',
        file: null,
    });

    const filteredTemplates = useMemo(
        () => mappingTemplates.filter((tpl) => tpl.importType === stageForm.data.import_type),
        [mappingTemplates, stageForm.data.import_type],
    );

    const handleDownloadSample = () => {
        const content = SAMPLE_CSV_CONTENT[stageForm.data.import_type];
        const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `minta_${stageForm.data.import_type}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleStageSubmit = (e: FormEvent) => {
        e.preventDefault();
        stageForm.post('/imports/stage', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const handleCommit = () => {
        if (!stagedBatch) return;
        setCommitting(true);
        router.post(
            `/imports/${stagedBatch.id}/commit`,
            { skip_duplicates: skipDuplicates },
            {
                onFinish: () => setCommitting(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.imports.startWizardBtn} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            href="/imports"
                            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="size-3.5" />
                            Vissza az importokhoz
                        </Link>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight">
                            {t.imports.startWizardBtn}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kétlépéses CSV/XLSX adatbetöltés előzetes validálással és
                            duplikáció-szűréssel
                        </p>
                    </div>

                    <Button type="button" variant="outline" size="sm" onClick={handleDownloadSample}>
                        <Download className="mr-1.5 size-4" />
                        Minta CSV letöltése ({stageForm.data.import_type})
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <UploadCloud className="size-4 text-primary" />
                            1. lépés – CSV fájl feltöltése és előzetes validálása
                        </CardTitle>
                        <CardDescription>
                            A feltöltött fájl először elemzésre kerül (staging); semmi nem íródik a
                            pénzügyi táblákba a jóváhagyásod előtt.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleStageSubmit} className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium">Adattípus *</label>
                                <select
                                    value={stageForm.data.import_type}
                                    onChange={(e) => {
                                        const nextType = e.target.value as
                                            | 'timesheets'
                                            | 'invoices'
                                            | 'costs';
                                        stageForm.setData({
                                            ...stageForm.data,
                                            import_type: nextType,
                                            mapping_template_id: '',
                                        });
                                    }}
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="timesheets">Munkaidő export (timesheets)</option>
                                    <option value="invoices">Számlasorok (invoices)</option>
                                    <option value="costs">Projektköltségek (costs)</option>
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium">Oszlopleképezési sablon</label>
                                <select
                                    value={stageForm.data.mapping_template_id}
                                    onChange={(e) =>
                                        stageForm.setData('mapping_template_id', e.target.value)
                                    }
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="">Automatikus / mentett sablon választása...</option>
                                    {filteredTemplates.map((tpl) => (
                                        <option key={tpl.id} value={tpl.id}>
                                            {tpl.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium">CSV vagy Excel (.xlsx) fájl kiválasztása *</label>
                                <input
                                    type="file"
                                    accept=".csv,.txt,.xlsx,.xls"
                                    onChange={(e) =>
                                        stageForm.setData('file', e.target.files?.[0] ?? null)
                                    }
                                    required
                                    className="block h-9 w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs file:mr-3 file:rounded file:border-0 file:bg-primary/10 file:px-2 file:py-0.5 file:text-xs file:font-medium file:text-primary"
                                />
                                {stageForm.errors.file && (
                                    <p className="text-xs text-destructive">
                                        {stageForm.errors.file}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end md:col-span-3">
                                <Button
                                    type="submit"
                                    disabled={stageForm.processing || !stageForm.data.file}
                                >
                                    <FileSpreadsheet className="mr-1.5 size-4" />
                                    {stageForm.processing
                                        ? 'Elemzés folyamatban...'
                                        : 'Fájl elemzése és előnézet'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {stagedBatch && (
                    <Card className="border-primary/40">
                        <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="font-mono">
                                        {stagedBatch.batchCode}
                                    </Badge>
                                    <CardTitle className="text-base">
                                        2. lépés – Soronkénti előnézet és jóváhagyás (
                                        {stagedBatch.originalFilename})
                                    </CardTitle>
                                </div>
                                <CardDescription className="mt-1">
                                    Összesen {formatNumber(stagedBatch.totalRows, 0)} sor •{' '}
                                    {formatNumber(stagedBatch.importedRows, 0)} érvényes •{' '}
                                    {formatNumber(stagedBatch.errorRows, 0)} hibás •{' '}
                                    {formatNumber(stagedBatch.duplicateSuspects, 0)} duplikáció-gyanús
                                </CardDescription>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <label className="inline-flex items-center gap-2 text-xs">
                                    <input
                                        type="checkbox"
                                        checked={skipDuplicates}
                                        onChange={(e) => setSkipDuplicates(e.target.checked)}
                                    />
                                    <span>Duplikáció-gyanús sorok kihagyása</span>
                                </label>

                                <Button
                                    type="button"
                                    onClick={handleCommit}
                                    disabled={committing || stagedBatch.importedRows === 0}
                                >
                                    <CheckCircle2 className="mr-1.5 size-4" />
                                    {committing
                                        ? 'Rögzítés...'
                                        : 'Import jóváhagyása és mentése'}
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="border-b text-muted-foreground">
                                            <th className="pb-2.5 pr-3 font-medium">Sor #</th>
                                            <th className="pb-2.5 pr-3 font-medium">Állapot</th>
                                            <th className="pb-2.5 pr-3 font-medium">
                                                Nyers adatok (CSV)
                                            </th>
                                            <th className="pb-2.5 font-medium">
                                                Validációs megjegyzések
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {stagedBatch.rows.map((row) => (
                                            <tr key={row.id} className="hover:bg-muted/40">
                                                <td className="py-2.5 pr-3 font-mono font-semibold">
                                                    #{row.rowNumber}
                                                </td>
                                                <td className="py-2.5 pr-3">
                                                    <Badge
                                                        variant={
                                                            row.status === 'valid'
                                                                ? 'default'
                                                                : row.status === 'error'
                                                                  ? 'destructive'
                                                                  : 'secondary'
                                                        }
                                                    >
                                                        {row.status}
                                                    </Badge>
                                                </td>
                                                <td className="py-2.5 pr-3 font-mono">
                                                    {Object.entries(row.rawPayload)
                                                        .slice(0, 6)
                                                        .map(([k, v]) => `${k}: ${v ?? 'NULL'}`)
                                                        .join(' | ')}
                                                </td>
                                                <td className="py-2.5">
                                                    {row.issues.length === 0 ? (
                                                        <span className="text-emerald-600 dark:text-emerald-400">
                                                            OK
                                                        </span>
                                                    ) : (
                                                        <div className="space-y-0.5 text-amber-700 dark:text-amber-300">
                                                            {row.issues.map((issue, idx) => (
                                                                <div
                                                                    key={idx}
                                                                    className="flex items-center gap-1"
                                                                >
                                                                    <AlertTriangle className="size-3 shrink-0" />
                                                                    <span>{issue}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
