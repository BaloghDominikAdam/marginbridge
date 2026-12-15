import { Head, router, useForm } from '@inertiajs/react';
import {
    Building2,
    CheckCircle2,
    History,
    RotateCcw,
    Shield,
    Users,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useMarginBridgeWorkspace } from '@/hooks/useMarginBridgeWorkspace';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export default function SettingsIndex() {
    const { t } = useI18n();
    const { organization, members, recentAuditLogs, flashStatus } = useMarginBridgeWorkspace();

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.settings, href: '/organization-settings' },
    ];

    const [resetting, setResetting] = useState(false);

    const orgForm = useForm<{
        name: string;
        default_target_margin_percent: string;
    }>({
        name: organization.name,
        default_target_margin_percent: String(organization.defaultTargetMarginPercent),
    });

    const handleSaveOrg = (e: FormEvent) => {
        e.preventDefault();
        orgForm.patch('/organization-settings', {
            preserveScroll: true,
        });
    };

    const handleResetDemo = () => {
        setResetting(true);
        router.post(
            '/organization-settings/reset-demo',
            {},
            {
                preserveScroll: true,
                onFinish: () => setResetting(false),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.settings.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">{t.settings.heading}</h1>
                        <p className="mt-1 text-sm text-muted-foreground">{t.settings.subtitle}</p>
                    </div>

                    {organization.isDemo && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleResetDemo}
                            disabled={resetting}
                        >
                            <RotateCcw className="mr-1.5 size-4" />
                            {resetting
                                ? 'Visszaállítás...'
                                : 'Demó adatbázis visszaállítása'}
                        </Button>
                    )}
                </div>

                {flashStatus && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flashStatus}</span>
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Building2 className="size-4 text-primary" />
                                Szervezeti alapadatok
                            </CardTitle>
                            <CardDescription>
                                A PostgreSQL adatbázisban tárolt cégprofil és alapértelmezett
                                célárrés
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSaveOrg} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Cégnév</label>
                                    <Input
                                        value={orgForm.data.name}
                                        onChange={(e) => orgForm.setData('name', e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium">Alapdeviza</label>
                                        <Input value={organization.baseCurrency} disabled />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-medium">
                                            Alapértelmezett célárrés (%)
                                        </label>
                                        <Input
                                            type="number"
                                            step="0.1"
                                            value={orgForm.data.default_target_margin_percent}
                                            onChange={(e) =>
                                                orgForm.setData(
                                                    'default_target_margin_percent',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <Button type="submit" disabled={orgForm.processing}>
                                        {orgForm.processing ? 'Mentés...' : 'Beállítások mentése'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Users className="size-4 text-primary" />
                                Szervezeti tagok és szerepkörök ({members.length})
                            </CardTitle>
                            <CardDescription>
                                Többcéges hozzáférés-vezérlés (RBAC)
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {members.map((member) => (
                                <div
                                    key={member.id}
                                    className="flex items-center justify-between rounded-lg border p-3 text-sm"
                                >
                                    <div>
                                        <div className="font-medium">{member.name}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {member.email}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="gap-1 font-mono text-xs">
                                            <Shield className="size-3" />
                                            {member.role}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <History className="size-4 text-primary" />
                            Legutóbbi audit napló események ({recentAuditLogs.length})
                        </CardTitle>
                        <CardDescription>
                            Minden import, projektmódosítás és kivétellezárás automatikusan
                            naplózásra kerül
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {recentAuditLogs.map((log) => (
                            <div
                                key={log.id}
                                className="flex flex-col justify-between gap-1 rounded-md border px-3 py-2 text-xs sm:flex-row sm:items-center"
                            >
                                <div className="flex items-center gap-2">
                                    <Badge variant="secondary" className="font-mono text-[11px]">
                                        {log.action}
                                    </Badge>
                                    <span className="font-medium">{log.userName}</span>
                                    <span className="font-mono text-muted-foreground">
                                        {JSON.stringify(log.metadata)}
                                    </span>
                                </div>
                                <span className="text-muted-foreground">{log.createdAt}</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
