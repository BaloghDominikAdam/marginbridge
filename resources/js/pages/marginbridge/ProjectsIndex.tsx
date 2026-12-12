import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Filter, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { getPortfolioSummaries } from '@/data/mockMarginBridgeData';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export default function ProjectsIndex() {
    const { t, formatCurrency, formatNumber, formatPercent, formatDate } = useI18n();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.projects, href: '/projects' },
    ];

    const initialParams =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>(
        initialParams?.get('status') ?? 'ALL',
    );
    const [countryFilter, setCountryFilter] = useState<string>('ALL');
    const [marginFilter, setMarginFilter] = useState<string>(
        initialParams?.get('margin') === 'low' ? 'LOW' : 'ALL',
    );

    const summaries = useMemo(() => getPortfolioSummaries('invoiced_net'), []);

    const filteredSummaries = useMemo(() => {
        return summaries.filter((item) => {
            const q = searchQuery.trim().toLowerCase();
            const matchesQuery =
                q === '' ||
                item.project.code.toLowerCase().includes(q) ||
                item.project.name.toLowerCase().includes(q) ||
                item.project.clientName.toLowerCase().includes(q);

            const matchesStatus =
                statusFilter === 'ALL' || item.project.status === statusFilter;

            const matchesCountry =
                countryFilter === 'ALL' || item.project.countryCode === countryFilter;

            const matchesMargin =
                marginFilter === 'ALL' ||
                (marginFilter === 'LOW' && item.isBelowTargetMargin);

            return matchesQuery && matchesStatus && matchesCountry && matchesMargin;
        });
    }, [summaries, searchQuery, statusFilter, countryFilter, marginFilter]);

    const hasActiveFilters =
        searchQuery !== '' ||
        statusFilter !== 'ALL' ||
        countryFilter !== 'ALL' ||
        marginFilter !== 'ALL';

    const resetFilters = () => {
        setSearchQuery('');
        setStatusFilter('ALL');
        setCountryFilter('ALL');
        setMarginFilter('ALL');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.projects.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{t.projects.heading}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t.projects.subtitle}
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/imports/wizard">{t.projects.newImportBtn}</Link>
                    </Button>
                </div>

                {/* Kereső és szűrősáv */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                            <div className="relative lg:col-span-2">
                                <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                <Input
                                    placeholder={t.projects.searchPlaceholder}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9"
                                />
                            </div>

                            <div>
                                <select
                                    aria-label={t.projects.colStatus}
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="ALL">{t.projects.allStatuses}</option>
                                    <option value="Active">Active</option>
                                    <option value="Completed">Completed</option>
                                    <option value="On hold">On hold</option>
                                    <option value="Draft">Draft</option>
                                </select>
                            </div>

                            <div>
                                <select
                                    aria-label={t.projects.colClientCountry}
                                    value={countryFilter}
                                    onChange={(e) => setCountryFilter(e.target.value)}
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="ALL">{t.projects.allCountries}</option>
                                    <option value="AT">AT</option>
                                    <option value="DE">DE</option>
                                    <option value="HU">HU</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2">
                                <select
                                    aria-label={t.projects.colMargin}
                                    value={marginFilter}
                                    onChange={(e) => setMarginFilter(e.target.value)}
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="ALL">{t.projects.allMargins}</option>
                                    <option value="LOW">{t.projects.belowTargetMargin}</option>
                                </select>

                                {hasActiveFilters && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={resetFilters}
                                        title={t.common.resetFilters}
                                    >
                                        <X className="size-4" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Eredménylista */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Filter className="size-4 text-muted-foreground" />
                            {t.projects.resultsCount} ({formatNumber(filteredSummaries.length, 0)})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {filteredSummaries.length === 0 ? (
                            <div className="py-10 text-center text-sm text-muted-foreground">
                                {t.projects.noResults}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b text-xs text-muted-foreground">
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projects.colCodeProject}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projects.colClientCountry}
                                            </th>
                                            <th className="pb-3 pr-4 font-medium">
                                                {t.projects.colStatus}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projects.colContractNet}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projects.colKnownCost}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projects.colMargin}
                                            </th>
                                            <th className="pb-3 pr-4 text-right font-medium">
                                                {t.projects.colExceptions}
                                            </th>
                                            <th className="pb-3 text-right font-medium">
                                                {t.projects.colAction}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {filteredSummaries.map((item) => (
                                            <tr
                                                key={item.project.id}
                                                className="transition hover:bg-muted/40"
                                            >
                                                <td className="py-3.5 pr-4">
                                                    <div className="font-mono text-xs font-semibold text-primary">
                                                        {item.project.code}
                                                    </div>
                                                    <div className="font-medium">
                                                        {item.project.name}
                                                    </div>
                                                    <div className="text-[11px] text-muted-foreground">
                                                        {t.projects.updatedLabel}:{' '}
                                                        {formatDate(item.project.lastUpdatedAt)}
                                                    </div>
                                                </td>
                                                <td className="py-3.5 pr-4">
                                                    <div>{item.project.clientName}</div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {item.project.location}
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
                                                        item.totalKnownCostNet,
                                                        item.project.currency,
                                                    )}
                                                    {item.hasIncompleteCostData && (
                                                        <div className="text-[11px] text-amber-600 dark:text-amber-400">
                                                            {t.dashboard.missingCostRateBadge}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3.5 pr-4 text-right font-mono">
                                                    {item.marginPercent === null ? (
                                                        <span className="text-xs text-muted-foreground">
                                                            {t.common.notCalculable}
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className={`font-semibold ${
                                                                item.isBelowTargetMargin
                                                                    ? 'text-destructive'
                                                                    : 'text-emerald-600 dark:text-emerald-400'
                                                            }`}
                                                        >
                                                            {formatPercent(item.marginPercent)}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3.5 pr-4 text-right">
                                                    {item.openExceptionsCount > 0 ? (
                                                        <Badge variant="destructive">
                                                            {formatNumber(
                                                                item.openExceptionsCount,
                                                                0,
                                                            )}
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="outline">0</Badge>
                                                    )}
                                                </td>
                                                <td className="py-3.5 text-right">
                                                    <Button asChild size="sm" variant="ghost">
                                                        <Link href={`/projects/${item.project.code}`}>
                                                            {t.common.details}
                                                            <ArrowRight className="ml-1 size-3.5" />
                                                        </Link>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}