import { Head } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { LanguageSwitcher } from '@/components/marginbridge/LanguageSwitcher';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { DEMO_MAPPING_TEMPLATES, DEMO_ORGANIZATION } from '@/data/mockMarginBridgeData';
import { useI18n } from '@/i18n/I18nContext';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

export default function SettingsIndex() {
    const { t, formatNumber } = useI18n();

    const [orgName, setOrgName] = useState(DEMO_ORGANIZATION.name);
    const [targetMargin, setTargetMargin] = useState(
        String(DEMO_ORGANIZATION.defaultTargetMarginPercent),
    );
    const [saved, setSaved] = useState(false);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: t.nav.dashboard, href: '/dashboard' },
        { title: t.nav.settings, href: '/organization-settings' },
    ];

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setSaved(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={t.settings.pageTitle} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{t.settings.heading}</h1>
                    <p className="mt-1 text-sm text-muted-foreground">{t.settings.subtitle}</p>
                </div>

                {/* Szervezeti beállítások */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t.settings.orgCardTitle}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">
                                        {t.settings.orgNameLabel}
                                    </label>
                                    <Input
                                        value={orgName}
                                        onChange={(e) => {
                                            setOrgName(e.target.value);
                                            setSaved(false);
                                        }}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">
                                        {t.settings.baseCurrencyLabel}
                                    </label>
                                    <Input value={DEMO_ORGANIZATION.baseCurrency} disabled />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-muted-foreground">
                                        {t.settings.targetMarginLabel}
                                    </label>
                                    <Input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={targetMargin}
                                        onChange={(e) => {
                                            setTargetMargin(e.target.value);
                                            setSaved(false);
                                        }}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-medium text-muted-foreground">
                                        {t.settings.languageLabel}
                                    </label>
                                    <LanguageSwitcher />
                                </div>
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <Button type="submit">{t.common.save}</Button>
                                {saved && (
                                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2 className="size-4" />
                                        {t.settings.savedNotice}
                                    </span>
                                )}
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Mentett mapping sablonok */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">{t.settings.templatesCardTitle}</CardTitle>
                        <CardDescription>{t.settings.templatesCardDesc}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b text-xs text-muted-foreground">
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.settings.colTemplateName}
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.settings.colImportType}
                                        </th>
                                        <th className="pb-3 pr-4 font-medium">
                                            {t.settings.colSourceHint}
                                        </th>
                                        <th className="pb-3 text-right font-medium">
                                            {t.settings.colMappedFields}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {DEMO_MAPPING_TEMPLATES.map((tpl) => (
                                        <tr key={tpl.id}>
                                            <td className="py-3.5 pr-4 font-medium">{tpl.name}</td>
                                            <td className="py-3.5 pr-4">
                                                <Badge variant="outline" className="font-mono">
                                                    {tpl.importType}
                                                </Badge>
                                            </td>
                                            <td className="py-3.5 pr-4 text-xs text-muted-foreground">
                                                {tpl.sourceSystemHint}
                                            </td>
                                            <td className="py-3.5 text-right font-mono">
                                                {formatNumber(
                                                    Object.keys(tpl.columnMap).length,
                                                    0,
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