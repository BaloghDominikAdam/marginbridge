import { Head, Link } from '@inertiajs/react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SourceTraceButton } from '@/components/marginbridge/SourceTraceButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DEMO_EXCEPTIONS, DEMO_ORGANIZATION } from '@/data/mockMarginBridgeData';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { DemoException, ExceptionSeverity, ExceptionStatus } from '@/types/marginbridge';

export default function ExceptionsIndex() {
    const { t, formatCurrency, formatNumber, formatDate } = useI18n();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.exceptions, href: '/exceptions' },
    ];

    const initialParams =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;

    const [items, setItems] = useState<DemoException[]>(DEMO_EXCEPTIONS);
    const [ruleFilter, setRuleFilter] = useState<string>(initialParams?.get('rule') ?? 'ALL');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            const matchesRule = ruleFilter === 'ALL' || item.ruleKey === ruleFilter;
            const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
            return matchesRule && matchesStatus;
        });
    }, [items, ruleFilter, statusFilter]);

    const updateStatus = (id: string, nextStatus: ExceptionStatus) => {
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
        );
    };

    const getSeverityBadge = (severity: ExceptionSeverity) => {
        switch (severity) {
            case 'critical':
                return (
                    <Badge variant="destructive" className="gap-1">
                        <AlertCircle className="size-3" />
                        {t.exceptions.severityCritical}
                    </Badge>
                );
            case 'warning':
                return (
                    <Badge
                        variant="outline"
                        className="gap-1 border-amber-500/50 text-amber-600 dark:text-amber-400"
                    >
                        <AlertTriangle className="size-3" />
                        {t.exceptions.severityWarning}
                    </Badge>
                );
            case 'info':
                return (
                    <Badge variant="secondary" className="gap-1">
                        <Info className="size-3" />
                        {t.exceptions.severityInfo}
                    </Badge>
                );
        }
    };

    const getStatusLabel = (status: ExceptionStatus) => {
        switch (status) {
            case 'open':
                return t.exceptions.statusOpen;
            case 'acknowledged':
                return t.exceptions.statusAcknowledged;
            case 'resolved':
                return t.exceptions.statusResolved;
            case 'ignored':
                return t.exceptions.statusIgnored;
        }
    };

    const uniqueRules = useMemo(
        () => Array.from(new Set(DEMO_EXCEPTIONS.map((e) => e.ruleKey))),
        [],
    );

    const hasActiveFilters = ruleFilter !== 'ALL' || statusFilter !== 'ALL';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.exceptions.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{t.exceptions.heading}</h1>
                    <p className="mt-1 text-sm text-muted-foreground">{t.exceptions.subtitle}</p>
                </div>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-wrap items-center gap-3">
                            <select
                                aria-label={t.exceptions.filterAllRules}
                                value={ruleFilter}
                                onChange={(e) => setRuleFilter(e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 font-mono text-xs"
                            >
                                <option value="ALL">{t.exceptions.filterAllRules}</option>
                                {uniqueRules.map((rule) => (
                                    <option key={rule} value={rule}>
                                        {rule}
                                    </option>
                                ))}
                            </select>

                            <select
                                aria-label={t.exceptions.filterAllStatuses}
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="ALL">{t.exceptions.filterAllStatuses}</option>
                                <option value="open">{t.exceptions.statusOpen}</option>
                                <option value="acknowledged">{t.exceptions.statusAcknowledged}</option>
                                <option value="resolved">{t.exceptions.statusResolved}</option>
                            </select>

                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        setRuleFilter('ALL');
                                        setStatusFilter('ALL');
                                    }}
                                >
                                    <X className="mr-1 size-4" />
                                    {t.common.resetFilters}
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base">
                            {t.nav.exceptions} ({formatNumber(filteredItems.length, 0)})
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {filteredItems.map((exc) => (
                            <div
                                key={exc.id}
                                className="flex flex-col justify-between gap-4 rounded-lg border p-4 lg:flex-row lg:items-center"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {getSeverityBadge(exc.severity)}
                                        <Badge variant="outline" className="font-mono text-[11px]">
                                            {exc.ruleKey}
                                        </Badge>
                                        <Badge
                                            variant={
                                                exc.status === 'resolved' ? 'default' : 'secondary'
                                            }
                                        >
                                            {getStatusLabel(exc.status)}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDate(exc.detectedAt)}
                                        </span>
                                    </div>

                                    <div className="text-base font-semibold">{exc.title}</div>
                                    <p className="text-xs text-muted-foreground">{exc.reason}</p>

                                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                                        <div>
                                            <span className="text-muted-foreground">
                                                {t.exceptions.projectLabel}:{' '}
                                            </span>
                                            {exc.projectCode ? (
                                                <Link
                                                    href={`/projects/${exc.projectCode}`}
                                                    className="font-mono font-semibold text-primary hover:underline"
                                                >
                                                    {exc.projectCode}
                                                </Link>
                                            ) : (
                                                <span className="font-medium text-destructive">
                                                    {t.exceptions.unassignedProject}
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            <span className="text-muted-foreground">
                                                {t.exceptions.impactLabel}:{' '}
                                            </span>
                                            <span className="font-mono font-semibold">
                                                {exc.estimatedImpactNet !== null
                                                    ? formatCurrency(
                                                          exc.estimatedImpactNet,
                                                          exc.currency ??
                                                              DEMO_ORGANIZATION.baseCurrency,
                                                      )
                                                    : t.common.missingData}
                                            </span>
                                        </div>

                                        {exc.assignedTo && (
                                            <div>
                                                <span className="text-muted-foreground">
                                                    {t.exceptions.assignedToLabel}:{' '}
                                                </span>
                                                <span className="font-medium">
                                                    {exc.assignedTo}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <SourceTraceButton
                                        metricTitle={exc.title}
                                        metricValue={
                                            exc.estimatedImpactNet !== null
                                                ? formatCurrency(
                                                      exc.estimatedImpactNet,
                                                      exc.currency ??
                                                          DEMO_ORGANIZATION.baseCurrency,
                                                  )
                                                : t.common.missingData
                                        }
                                        provenance={exc.provenance}
                                    />

                                    {exc.status !== 'acknowledged' && exc.status !== 'resolved' && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => updateStatus(exc.id, 'acknowledged')}
                                        >
                                            {t.exceptions.markAcknowledged}
                                        </Button>
                                    )}

                                    {exc.status !== 'resolved' ? (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => updateStatus(exc.id, 'resolved')}
                                        >
                                            <CheckCircle2 className="mr-1.5 size-3.5" />
                                            {t.exceptions.markResolved}
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => updateStatus(exc.id, 'open')}
                                        >
                                            <RotateCcw className="mr-1.5 size-3.5" />
                                            {t.exceptions.reopenBtn}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}