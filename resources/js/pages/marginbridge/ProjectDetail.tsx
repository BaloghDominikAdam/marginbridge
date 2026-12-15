import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    Clock,
    FileText,
    Pencil,
    Receipt,
    X,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { SourceTraceButton } from '@/components/marginbridge/SourceTraceButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useMarginBridgeWorkspace } from '@/hooks/useMarginBridgeWorkspace';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { ProjectStatus } from '@/types/marginbridge';

interface ProjectDetailProps {
    projectCode?: string;
}

export default function ProjectDetail({ projectCode }: ProjectDetailProps) {
    const { t, formatCurrency, formatPercent, formatNumber } = useI18n();
    const {
        getPortfolio,
        timeEntries,
        invoiceLines,
        costEntries,
        exceptions,
        flashStatus,
    } = useMarginBridgeWorkspace();

    const resolvedCode = useMemo(() => {
        if (projectCode) return projectCode;
        if (typeof window !== 'undefined') {
            const parts = window.location.pathname.split('/').filter(Boolean);
            return parts[parts.length - 1] ?? 'AT-2026-01';
        }
        return 'AT-2026-01';
    }, [projectCode]);

    const [revenueBase, setRevenueBase] = useState<'invoiced_net' | 'contract_net'>('invoiced_net');
    const [editing, setEditing] = useState(false);

    const summaries = useMemo(() => getPortfolio(revenueBase), [getPortfolio, revenueBase]);
    const summary = useMemo(
        () => summaries.find((s) => s.project.code === resolvedCode) ?? summaries[0],
        [summaries, resolvedCode],
    );

    const project = summary?.project;

    const projectTimeEntries = useMemo(
        () => (project ? timeEntries.filter((te) => te.projectCode === project.code) : []),
        [timeEntries, project],
    );
    const projectInvoices = useMemo(
        () => (project ? invoiceLines.filter((inv) => inv.projectCode === project.code) : []),
        [invoiceLines, project],
    );
    const projectCosts = useMemo(
        () => (project ? costEntries.filter((c) => c.projectCode === project.code) : []),
        [costEntries, project],
    );
    const projectExceptions = useMemo(
        () => (project ? exceptions.filter((ex) => ex.projectCode === project.code) : []),
        [exceptions, project],
    );

    const editForm = useForm<{
        name: string;
        client_name: string;
        status: ProjectStatus;
        contract_value_net: string;
        target_margin_percent: string;
    }>({
        name: project?.name ?? '',
        client_name: project?.clientName ?? '',
        status: project?.status ?? 'Active',
        contract_value_net: String(project?.contractValueNet ?? 0),
        target_margin_percent: String(project?.targetMarginPercent ?? 20),
    });

    if (!project || !summary) {
        return (
            <AppLayout breadcrumbs={[{ title: t.nav.projects, href: '/projects' }]}>
                <Head title="Projekt nem található" />
                <div className="p-6">
                    <p className="text-sm text-muted-foreground">A keresett projekt nem található.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/projects">Vissza a projektekhez</Link>
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.projects, href: '/projects' },
        { title: project.code, href: `/projects/${project.code}` },
    ];

    const handleEditSubmit = (e: FormEvent) => {
        e.preventDefault();
        editForm.patch(`/projects/${project.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${project.code} – ${project.name}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                        <Link
                            href="/projects"
                            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="size-3.5" />
                            Vissza a projektekhez
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2.5">
                            <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-sm font-bold text-primary">
                                {project.code}
                            </span>
                            <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
                            <Badge variant={project.status === 'Active' ? 'default' : 'secondary'}>
                                {project.status}
                            </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {project.clientName} ({project.countryCode}) • {t.common.currencyLabel}:{' '}
                            <span className="font-mono font-semibold text-foreground">
                                {project.currency}
                            </span>
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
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

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                if (!editing) {
                                    editForm.setData({
                                        name: project.name,
                                        client_name: project.clientName,
                                        status: project.status,
                                        contract_value_net: String(project.contractValueNet ?? 0),
                                        target_margin_percent: String(project.targetMarginPercent),
                                    });
                                }
                                setEditing((prev) => !prev);
                            }}
                        >
                            {editing ? (
                                <>
                                    <X className="mr-1.5 size-4" />
                                    {t.common.cancel}
                                </>
                            ) : (
                                <>
                                    <Pencil className="mr-1.5 size-4" />
                                    Szerkesztés
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {flashStatus && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flashStatus}</span>
                    </div>
                )}

                {editing && (
                    <Card className="border-primary/40">
                        <CardHeader>
                            <CardTitle className="text-base">Projekt paraméterek módosítása</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleEditSubmit}
                                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6"
                            >
                                <div className="space-y-1.5 lg:col-span-2">
                                    <label className="text-xs font-medium">Projekt neve *</label>
                                    <Input
                                        value={editForm.data.name}
                                        onChange={(e) => editForm.setData('name', e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Megrendelő *</label>
                                    <Input
                                        value={editForm.data.client_name}
                                        onChange={(e) =>
                                            editForm.setData('client_name', e.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Státusz *</label>
                                    <select
                                        value={editForm.data.status}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'status',
                                                e.target.value as ProjectStatus,
                                            )
                                        }
                                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Draft">Draft</option>
                                        <option value="On hold">On hold</option>
                                        <option value="Archived">Archived</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">
                                        Szerződés ({project.currency})
                                    </label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        value={editForm.data.contract_value_net}
                                        onChange={(e) =>
                                            editForm.setData('contract_value_net', e.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Célárrés (%)</label>
                                    <Input
                                        type="number"
                                        step="0.1"
                                        value={editForm.data.target_margin_percent}
                                        onChange={(e) =>
                                            editForm.setData(
                                                'target_margin_percent',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="flex justify-end sm:col-span-2 lg:col-span-6">
                                    <Button type="submit" disabled={editForm.processing}>
                                        {editForm.processing ? 'Mentés...' : t.common.save}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                Szerződéses / Kiszámlázott nettó
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="font-mono text-xl font-bold">
                                {formatCurrency(summary.invoicedNet, project.currency)}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">
                                Szerződés:{' '}
                                {formatCurrency(project.contractValueNet, project.currency)}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                Ismert összköltség (nettó)
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="font-mono text-xl font-bold">
                                {formatCurrency(summary.totalKnownCostNet, project.currency)}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">
                                Bér: {formatCurrency(summary.knownLabourCostNet, project.currency)}{' '}
                                • Alváll.:{' '}
                                {formatCurrency(summary.subcontractorCostNet, project.currency)}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                Számlázatlan jóváhagyott órák
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="font-mono text-xl font-bold text-orange-600 dark:text-orange-400">
                                {formatCurrency(summary.unbilledEstimatedNet, project.currency)}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">
                                {formatNumber(summary.unbilledApprovedHours, 0)} óra vár számlázásra
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground">
                                Projekt fedezet és árrés %
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="font-mono text-xl font-bold">
                                {formatCurrency(summary.marginNet, project.currency)}{' '}
                                {summary.marginPercent !== null && (
                                    <span
                                        className={
                                            summary.isBelowTargetMargin
                                                ? 'text-destructive'
                                                : 'text-emerald-600 dark:text-emerald-400'
                                        }
                                    >
                                        ({formatPercent(summary.marginPercent)})
                                    </span>
                                )}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">
                                Célárrés: {formatPercent(project.targetMarginPercent)}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {projectExceptions.length > 0 && (
                    <Card className="border-destructive/40">
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base text-destructive">
                                <AlertTriangle className="size-4" />
                                Projekthez tartozó eltérések ({projectExceptions.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2.5">
                            {projectExceptions.map((exc) => (
                                <div
                                    key={exc.id}
                                    className="flex flex-col justify-between gap-2 rounded-lg border p-3 text-sm sm:flex-row sm:items-center"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant={
                                                    exc.status === 'resolved'
                                                        ? 'secondary'
                                                        : 'destructive'
                                                }
                                            >
                                                {exc.status}
                                            </Badge>
                                            <span className="font-semibold">{exc.title}</span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            {exc.reason}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {exc.estimatedImpactNet !== null && (
                                            <span className="font-mono font-semibold">
                                                {formatCurrency(
                                                    exc.estimatedImpactNet,
                                                    exc.currency ?? project.currency,
                                                )}
                                            </span>
                                        )}
                                        <SourceTraceButton
                                            metricTitle={exc.title}
                                            metricValue={
                                                exc.estimatedImpactNet !== null
                                                    ? formatCurrency(
                                                          exc.estimatedImpactNet,
                                                          exc.currency ?? project.currency,
                                                      )
                                                    : t.common.missingData
                                            }
                                            provenance={exc.provenance}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Clock className="size-4 text-primary" />
                                Munkaidő-bejegyzések ({projectTimeEntries.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-xs">
                            {projectTimeEntries.map((te) => (
                                <div
                                    key={te.id}
                                    className="flex items-center justify-between rounded-md border p-2.5"
                                >
                                    <div>
                                        <div className="font-mono font-semibold">
                                            {te.workerRef} • {te.workDate} ({te.hours} óra)
                                        </div>
                                        <div className="text-muted-foreground">
                                            Állapot: {te.approvalStatus} •{' '}
                                            {te.invoicedLineId !== null
                                                ? 'Számlázva'
                                                : 'Számlázatlan'}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono">
                                            {te.internalCostRate !== null
                                                ? `${formatCurrency(te.hours * te.internalCostRate, te.currency)}`
                                                : 'Hiányzó óraráta'}
                                        </span>
                                        <SourceTraceButton
                                            metricTitle={`${te.workerRef} (${te.workDate})`}
                                            metricValue={`${te.hours} óra`}
                                            provenance={te.provenance}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Receipt className="size-4 text-primary" />
                                Számlák és direkt költségek (
                                {projectInvoices.length + projectCosts.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-xs">
                            {projectInvoices.map((inv) => (
                                <div
                                    key={inv.id}
                                    className="flex items-center justify-between rounded-md border p-2.5"
                                >
                                    <div>
                                        <div className="font-mono font-semibold">
                                            {inv.invoiceNumber}
                                        </div>
                                        <div className="text-muted-foreground">
                                            {inv.counterparty} • {inv.paymentStatus}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-semibold">
                                            {formatCurrency(inv.netAmount, inv.currency)}
                                        </span>
                                        <SourceTraceButton
                                            metricTitle={inv.invoiceNumber}
                                            metricValue={formatCurrency(inv.netAmount, inv.currency)}
                                            provenance={inv.provenance}
                                        />
                                    </div>
                                </div>
                            ))}

                            {projectCosts.map((c) => (
                                <div
                                    key={c.id}
                                    className="flex items-center justify-between rounded-md border p-2.5"
                                >
                                    <div>
                                        <div className="font-mono font-semibold">
                                            <FileText className="mr-1 inline size-3" />
                                            {c.supplierRef} ({c.category})
                                        </div>
                                        <div className="text-muted-foreground">{c.description}</div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-semibold">
                                            {formatCurrency(c.netAmount, c.currency)}
                                        </span>
                                        <SourceTraceButton
                                            metricTitle={c.supplierRef}
                                            metricValue={formatCurrency(c.netAmount, c.currency)}
                                            provenance={c.provenance}
                                        />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
