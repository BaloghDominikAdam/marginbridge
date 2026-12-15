import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    FolderKanban,
    Plus,
    Search,
    X,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useMarginBridgeWorkspace } from '@/hooks/useMarginBridgeWorkspace';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { CurrencyCode } from '@/types/marginbridge';

export default function ProjectsIndex() {
    const { t, formatCurrency, formatPercent, formatNumber } = useI18n();
    const { getPortfolio, organization, flashStatus } = useMarginBridgeWorkspace();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.projects, href: '/projects' },
    ];

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [showCreateForm, setShowCreateForm] = useState(false);

    const summaries = useMemo(() => getPortfolio('invoiced_net'), [getPortfolio]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return summaries.filter((s) => {
            const matchesStatus = statusFilter === 'ALL' || s.project.status === statusFilter;
            const matchesQuery =
                q === '' ||
                s.project.code.toLowerCase().includes(q) ||
                s.project.name.toLowerCase().includes(q) ||
                s.project.clientName.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [summaries, search, statusFilter]);

    const createForm = useForm<{
        code: string;
        name: string;
        client_name: string;
        country_code: string;
        currency: CurrencyCode;
        contract_value_net: string;
        target_margin_percent: string;
    }>({
        code: '',
        name: '',
        client_name: '',
        country_code: 'AT',
        currency: 'EUR',
        contract_value_net: '',
        target_margin_percent: String(organization.defaultTargetMarginPercent),
    });

    const handleCreateSubmit = (e: FormEvent) => {
        e.preventDefault();
        createForm.post('/projects', {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                setShowCreateForm(false);
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.projects.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{t.projects.heading}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t.projects.subtitle}</p>
                    </div>

                    <Button type="button" onClick={() => setShowCreateForm((prev) => !prev)}>
                        {showCreateForm ? (
                            <>
                                <X className="mr-1.5 size-4" />
                                {t.common.cancel}
                            </>
                        ) : (
                            <>
                                <Plus className="mr-1.5 size-4" />
                                Új projekt létrehozása
                            </>
                        )}
                    </Button>
                </div>

                {flashStatus && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flashStatus}</span>
                    </div>
                )}

                {showCreateForm && (
                    <Card className="border-primary/40">
                        <CardHeader>
                            <CardTitle className="text-base">
                                Új projekt rögzítése a PostgreSQL adatbázisba
                            </CardTitle>
                            <CardDescription>
                                A projekt saját devizanemet és egyedi célárrést kap; az árrés és a
                                kivételek automatikusan számolódnak.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleCreateSubmit}
                                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                            >
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Projektkód *</label>
                                    <Input
                                        placeholder="pl. AT-2026-08"
                                        value={createForm.data.code}
                                        onChange={(e) => createForm.setData('code', e.target.value)}
                                        required
                                    />
                                    {createForm.errors.code && (
                                        <p className="text-xs text-destructive">
                                            {createForm.errors.code}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <label className="text-xs font-medium">Projekt neve *</label>
                                    <Input
                                        placeholder="pl. Graz Ipari Csarnok Villamosítás"
                                        value={createForm.data.name}
                                        onChange={(e) => createForm.setData('name', e.target.value)}
                                        required
                                    />
                                    {createForm.errors.name && (
                                        <p className="text-xs text-destructive">
                                            {createForm.errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Megrendelő *</label>
                                    <Input
                                        placeholder="pl. StyriaTech GmbH"
                                        value={createForm.data.client_name}
                                        onChange={(e) =>
                                            createForm.setData('client_name', e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Országkód *</label>
                                    <Input
                                        maxLength={2}
                                        placeholder="AT / DE / HU"
                                        value={createForm.data.country_code}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'country_code',
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        required
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Devizanem *</label>
                                    <select
                                        value={createForm.data.currency}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'currency',
                                                e.target.value as CurrencyCode,
                                            )
                                        }
                                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="EUR">EUR</option>
                                        <option value="HUF">HUF</option>
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">
                                        Szerződéses érték (nettó) *
                                    </label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="85000"
                                        value={createForm.data.contract_value_net}
                                        onChange={(e) =>
                                            createForm.setData('contract_value_net', e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Célárrés (%) *</label>
                                    <Input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        max="100"
                                        value={createForm.data.target_margin_percent}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'target_margin_percent',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>

                                <div className="flex justify-end sm:col-span-2 lg:col-span-4">
                                    <Button type="submit" disabled={createForm.processing}>
                                        {createForm.processing
                                            ? 'Mentés...'
                                            : 'Projekt mentése PostgreSQL-be'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <FolderKanban className="size-4 text-primary" />
                            {t.projects.heading} ({formatNumber(filtered.length, 0)} /{' '}
                            {formatNumber(summaries.length, 0)})
                        </CardTitle>

                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder={t.projects.searchPlaceholder}
                                    className="h-9 w-60 pl-8"
                                />
                            </div>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="ALL">{t.projects.allStatuses}</option>
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                                <option value="Draft">Draft</option>
                                <option value="On hold">On hold</option>
                            </select>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs text-muted-foreground">
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.dashboard.colProject}
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.dashboard.colStatus}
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
                                            {t.dashboard.colMarginTarget}
                                        </th>
                                        <th className="pb-3 text-right font-medium">
                                            {t.dashboard.colExceptions}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {filtered.map((s) => (
                                        <tr
                                            key={s.project.id}
                                            className="group transition hover:bg-muted/40"
                                        >
                                            <td className="py-3.5 pr-4">
                                                <Link
                                                    href={`/projects/${s.project.code}`}
                                                    className="block"
                                                >
                                                    <div className="font-mono text-xs font-semibold text-primary group-hover:underline">
                                                        {s.project.code}
                                                    </div>
                                                    <div className="font-medium">
                                                        {s.project.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {s.project.clientName} (
                                                        {s.project.countryCode})
                                                    </div>
                                                </Link>
                                            </td>
                                            <td className="py-3.5 pr-4">
                                                <Badge
                                                    variant={
                                                        s.project.status === 'Active'
                                                            ? 'default'
                                                            : 'secondary'
                                                    }
                                                >
                                                    {s.project.status}
                                                </Badge>
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    s.project.contractValueNet,
                                                    s.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    s.invoicedNet,
                                                    s.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                {formatCurrency(
                                                    s.totalKnownCostNet,
                                                    s.project.currency,
                                                )}
                                            </td>
                                            <td className="py-3.5 pr-4 text-right font-mono">
                                                {s.marginPercent !== null ? (
                                                    <span
                                                        className={`font-semibold ${
                                                            s.isBelowTargetMargin
                                                                ? 'text-destructive'
                                                                : 'text-emerald-600 dark:text-emerald-400'
                                                        }`}
                                                    >
                                                        {formatPercent(s.marginPercent)}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        {t.common.missingData}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3.5 text-right">
                                                {s.openExceptionsCount > 0 ? (
                                                    <Badge variant="destructive" className="gap-1">
                                                        <AlertTriangle className="size-3" />
                                                        {s.openExceptionsCount}
                                                    </Badge>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">
                                                        0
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
            </div>
        </AppLayout>
    );
}
