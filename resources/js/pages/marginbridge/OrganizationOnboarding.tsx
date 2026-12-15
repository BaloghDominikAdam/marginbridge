import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Building2, CheckCircle2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { SupportedLocale } from '@/i18n/types';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import type { CurrencyCode } from '@/types/marginbridge';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Új cég létrehozása', href: '/onboarding/organization' },
];

export default function OrganizationOnboarding() {
    const form = useForm<{
        name: string;
        country_code: string;
        base_currency: CurrencyCode;
        default_locale: SupportedLocale;
        default_target_margin_percent: string;
    }>({
        name: '',
        country_code: 'HU',
        base_currency: 'EUR',
        default_locale: 'hu',
        default_target_margin_percent: '20',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/organizations');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Új cég / munkaterület indítása" />

            <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-3.5" />
                        Vissza a Dashboardra
                    </Link>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight">
                        Új cég és pénzügyi munkaterület létrehozása
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Minden cég teljes mértékben izolált PostgreSQL adatokat, saját
                        devizabeállításokat és előre konfigurált CSV import sablonokat kap.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Building2 className="size-4 text-primary" />
                            Cégadatok és alapértelmezett pénzügyi szabályok
                        </CardTitle>
                        <CardDescription>
                            Ezeket az értékeket később bármikor módosíthatod a Szervezeti
                            beállítások menüpontban.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium">Cégnév *</label>
                                <Input
                                    placeholder="pl. Dunamenti Villamosipari Kft."
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    required
                                />
                                {form.errors.name && (
                                    <p className="text-xs text-destructive">{form.errors.name}</p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">
                                        Székhely országkód *
                                    </label>
                                    <Input
                                        maxLength={2}
                                        placeholder="HU / AT / DE"
                                        value={form.data.country_code}
                                        onChange={(e) =>
                                            form.setData(
                                                'country_code',
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        required
                                    />
                                    {form.errors.country_code && (
                                        <p className="text-xs text-destructive">
                                            {form.errors.country_code}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">
                                        Alapértelmezett deviza *
                                    </label>
                                    <select
                                        value={form.data.base_currency}
                                        onChange={(e) =>
                                            form.setData(
                                                'base_currency',
                                                e.target.value as CurrencyCode,
                                            )
                                        }
                                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="EUR">EUR (Euró)</option>
                                        <option value="HUF">HUF (Magyar forint)</option>
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">
                                        Alapértelmezett célárrés (%) *
                                    </label>
                                    <Input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        max="100"
                                        value={form.data.default_target_margin_percent}
                                        onChange={(e) =>
                                            form.setData(
                                                'default_target_margin_percent',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium">Felület nyelve *</label>
                                    <select
                                        value={form.data.default_locale}
                                        onChange={(e) =>
                                            form.setData(
                                                'default_locale',
                                                e.target.value as SupportedLocale,
                                            )
                                        }
                                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    >
                                        <option value="hu">Magyar (HU)</option>
                                        <option value="en">English (EN)</option>
                                        <option value="de">Deutsch (DE)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1.5 font-medium text-foreground">
                                    <CheckCircle2 className="size-3.5 text-emerald-500" />
                                    Automatikusan létrejön az induláshoz:
                                </div>
                                <ul className="mt-1.5 list-inside list-disc space-y-0.5">
                                    <li>Tulajdonosi (Owner) jogosultság a fiókodhoz</li>
                                    <li>3 előre beállított CSV import sablon (Munkaidő, Számla, Költség)</li>
                                    <li>Azonnali átváltás az új cég munkaterületére</li>
                                </ul>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" asChild>
                                    <Link href="/dashboard">Mégse</Link>
                                </Button>
                                <Button type="submit" disabled={form.processing}>
                                    {form.processing
                                        ? 'Létrehozás...'
                                        : 'Cég létrehozása és belépés'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
