import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    Eye,
    Filter,
    FolderPlus,
    RotateCcw,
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

export default function ExceptionsIndex() {
    const { t, formatCurrency, formatNumber } = useI18n();
    const {
        exceptions,
        costEntries,
        projects,
        organization,
        flashStatus,
    } = useMarginBridgeWorkspace();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.exceptions, href: '/exceptions' },
    ];

    const initialRule =
        typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('rule') ?? 'ALL'
            : 'ALL';

    const [statusFilter, setStatusFilter] = useState<string>('ACTIVE');
    const [ruleFilter, setRuleFilter] = useState<string>(initialRule);
    const [assignProjectMap, setAssignProjectMap] = useState<Record<string, string>>({});

    const filteredExceptions = useMemo(() => {
        return exceptions.filter((exc) => {
            const matchesStatus =
                statusFilter === 'ALL'
                    ? true
                    : statusFilter === 'ACTIVE'
                      ? exc.status === 'open' || exc.status === 'acknowledged'
                      : exc.status === statusFilter;

            const matchesRule = ruleFilter === 'ALL' || exc.ruleKey === ruleFilter;

            return matchesStatus && matchesRule;
        });
    }, [exceptions, statusFilter, ruleFilter]);

    const orphanCosts = useMemo(
        () => costEntries.filter((c) => c.projectCode === null),
        [costEntries],
    );

    const handleStatusChange = (exceptionId: string, status: string) => {
        router.patch(
            `/exceptions/${exceptionId}`,
            { status },
            { preserveScroll: true },
        );
    };

    const handleAssignCost = (costId: string) => {
        const selectedProjectId = assignProjectMap[costId] ?? projects[0]?.id;
        if (!selectedProjectId) return;

        router.patch(
            `/costs/${costId}/assign`,
            { project_id: Number(selectedProjectId) },
            { preserveScroll: true },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.exceptions.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            {t.exceptions.heading}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t.exceptions.subtitle}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Filter className="size-4 text-muted-foreground" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="ACTIVE">Nyitott és nyugtázott</option>
                            <option value="open">Csak nyitott (open)</option>
                            <option value="acknowledged">Nyugtázott (acknowledged)</option>
                            <option value="resolved">Megoldott (resolved)</option>
                            <option value="ALL">Összes státusz</option>
                        </select>

                        <select
                            value={ruleFilter}
                            onChange={(e) => setRuleFilter(e.target.value)}
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            <option value="ALL">Összes szabálytípus</option>
                            <option value="unbilled_approved_hours">Számlázatlan órák</option>
                            <option value="unassigned_cost">Árva költségek</option>
                            <option value="missing_cost_rate">Hiányzó óraköltség</option>
                            <option value="low_margin">Alacsony projektárrés</option>
                            <option value="overdue_invoice">Lejárt kimenő számla</option>
                        </select>
                    </div>
                </div>

                {flashStatus && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flashStatus}</span>
                    </div>
                )}

                {/* Árva költségek gyors hozzárendelése */}
                {orphanCosts.length > 0 && (
                    <Card className="border-destructive/40">
                        <CardHeader className="pb-3">
                            <CardTitle className="flex items-center gap-2 text-base text-destructive">
                                <FolderPlus className="size-4" />
                                Projekthez nem rendelt (árva) költségek (
                                {formatNumber(orphanCosts.length, 0)})
                            </CardTitle>
                            <CardDescription>
                                Válaszd ki a célprojektet, és a rendszer azonnal ráterheli a
                                költséget, újraszámolja az árrést, és lezárja az eltérést.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {orphanCosts.map((cost) => (
                                <div
                                    key={cost.id}
                                    className="flex flex-col justify-between gap-3 rounded-lg border p-3.5 sm:flex-row sm:items-center"
                                >
                                    <div className="space-y-1 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="destructive" className="font-mono text-xs">
                                                {cost.rawProjectCode ?? 'ÜRES KÓD'}
                                            </Badge>
                                            <span className="font-semibold">
                                                {cost.supplierRef}
                                            </span>
                                            <span className="font-mono font-bold">
                                                {formatCurrency(cost.netAmount, cost.currency)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {cost.description} ({cost.costDate})
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <select
                                            value={assignProjectMap[cost.id] ?? projects[0]?.id ?? ''}
                                            onChange={(e) =>
                                                setAssignProjectMap((prev) => ({
                                                    ...prev,
                                                    [cost.id]: e.target.value,
                                                }))
                                            }
                                            className="h-9 rounded-md border border-input bg-background px-3 text-xs"
                                        >
                                            {projects.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.code} – {p.name} ({p.currency})
                                                </option>
                                            ))}
                                        </select>
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => handleAssignCost(cost.id)}
                                        >
                                            Hozzárendelés
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <AlertTriangle className="size-4 text-destructive" />
                            {t.exceptions.heading} ({formatNumber(filteredExceptions.length, 0)})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {filteredExceptions.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                Nincs a szűrésnek megfelelő eltérés.
                            </p>
                        ) : (
                            filteredExceptions.map((exc) => (
                                <div
                                    key={exc.id}
                                    className="flex flex-col justify-between gap-4 rounded-lg border p-4 lg:flex-row lg:items-center"
                                >
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge
                                                variant={
                                                    exc.severity === 'critical'
                                                        ? 'destructive'
                                                        : 'secondary'
                                                }
                                            >
                                                {exc.severity}
                                            </Badge>
                                            <Badge variant="outline">{exc.status}</Badge>
                                            {exc.projectCode ? (
                                                <Link
                                                    href={`/projects/${exc.projectCode}`}
                                                    className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold hover:underline"
                                                >
                                                    {exc.projectCode}
                                                </Link>
                                            ) : (
                                                <span className="font-mono text-xs text-muted-foreground">
                                                    {t.exceptions.unassignedProject}
                                                </span>
                                            )}
                                            <span className="font-semibold">{exc.title}</span>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {exc.reason}
                                        </p>
                                        <div className="text-[11px] text-muted-foreground">
                                            Felelős: {exc.assignedTo ?? 'Nincs kijelölve'} •
                                            Észlelve: {exc.detectedAt}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="mr-2 font-mono text-sm font-semibold">
                                            {exc.estimatedImpactNet !== null
                                                ? formatCurrency(
                                                      exc.estimatedImpactNet,
                                                      exc.currency ?? organization.baseCurrency,
                                                  )
                                                : t.common.missingData}
                                        </span>

                                        <SourceTraceButton
                                            metricTitle={exc.title}
                                            metricValue={
                                                exc.estimatedImpactNet !== null
                                                    ? formatCurrency(
                                                          exc.estimatedImpactNet,
                                                          exc.currency ?? organization.baseCurrency,
                                                      )
                                                    : t.common.missingData
                                            }
                                            provenance={exc.provenance}
                                        />

                                        {exc.status === 'open' && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    handleStatusChange(exc.id, 'acknowledged')
                                                }
                                            >
                                                <Eye className="mr-1 size-3.5" />
                                                Nyugtázás
                                            </Button>
                                        )}

                                        {exc.status !== 'resolved' ? (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    handleStatusChange(exc.id, 'resolved')
                                                }
                                            >
                                                <CheckCircle2 className="mr-1 size-3.5" />
                                                Megoldva
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleStatusChange(exc.id, 'open')}
                                            >
                                                <RotateCcw className="mr-1 size-3.5" />
                                                Újranyitás
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
