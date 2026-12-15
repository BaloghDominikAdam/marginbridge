import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Check, CheckCircle2, CreditCard, ExternalLink, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

interface PlanItem {
    key: 'starter' | 'growth' | 'scale';
    name: string;
    monthlyPriceHuf: number;
    yearlyPriceHuf: number;
    stripeConfigured: boolean;
    limits: {
        max_active_projects: number | null;
        max_monthly_imports: number | null;
        max_members: number | null;
        max_organizations_per_owner: number;
        multi_currency: boolean;
        custom_templates: boolean;
        scheduled_executive_digest: boolean;
        audit_retention_days: number | null;
    };
}

interface BillingIndexProps {
    subscriptionState: {
        planKey: string;
        planName: string;
        status: string;
        isReadOnly: boolean;
        daysLeftInTrial: number | null;
        limits: PlanItem['limits'];
        usage: {
            activeProjects: number;
            monthlyImports: number;
            activeMembers: number;
        };
    };
    plans: PlanItem[];
    billingProfile: {
        billingEmail: string;
        taxId: string;
        billingAddress: string;
        hasStripeCustomer: boolean;
        pmLastFour: string | null;
    };
}

export default function BillingIndex({
    subscriptionState,
    plans,
    billingProfile,
}: BillingIndexProps) {
    const page = usePage<{ flash?: { status?: string } }>();
    const flashStatus = page.props.flash?.status;

    const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly');

    const detailsForm = useForm({
        billing_email: billingProfile.billingEmail,
        tax_id: billingProfile.taxId,
        billing_address: billingProfile.billingAddress,
    });

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Vezérlőpult', href: '/dashboard' },
        { title: 'Előfizetés & Számlázás', href: '/billing' },
    ];

    const handleSaveDetails = (e: FormEvent) => {
        e.preventDefault();
        detailsForm.patch('/billing/details', { preserveScroll: true });
    };

    const handleSelectPlan = (planKey: string) => {
        router.post('/billing/checkout', { plan: planKey, interval });
    };

    const handleOpenPortal = () => {
        router.post('/billing/portal');
    };

    const formatHuf = (amount: number) =>
        new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 0 }).format(amount) + ' Ft';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Előfizetés & Számlázás" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Előfizetés &amp; Számlázás</h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Csomagkezelés, havi kvóták és számlázási adatok a MarginBridge munkaterülethez.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="inline-flex rounded-lg border bg-muted p-1">
                            <button
                                type="button"
                                onClick={() => setInterval('monthly')}
                                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                                    interval === 'monthly'
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Havi fizetés
                            </button>
                            <button
                                type="button"
                                onClick={() => setInterval('yearly')}
                                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                                    interval === 'yearly'
                                        ? 'bg-background text-foreground shadow-xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                Éves (-2 hónap)
                            </button>
                        </div>

                        {billingProfile.hasStripeCustomer && (
                            <Button type="button" variant="outline" size="sm" onClick={handleOpenPortal}>
                                <ExternalLink className="mr-1.5 size-4" />
                                Stripe Ügyfélportál
                            </Button>
                        )}
                    </div>
                </div>

                {flashStatus && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{flashStatus}</span>
                    </div>
                )}

                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-base">
                                    Aktuális csomag: {subscriptionState.planName}
                                </CardTitle>
                                <CardDescription>
                                    {subscriptionState.daysLeftInTrial !== null
                                        ? `Próbaidőszakból hátralévő idő: ${subscriptionState.daysLeftInTrial} nap`
                                        : 'Aktív előfizetési keretek az aktuális hónapra'}
                                </CardDescription>
                            </div>
                            <Badge variant={subscriptionState.isReadOnly ? 'destructive' : 'default'}>
                                {subscriptionState.status.toUpperCase()}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-lg border p-3">
                            <div className="text-xs text-muted-foreground">Aktív projektek</div>
                            <div className="mt-1 font-mono text-lg font-bold">
                                {subscriptionState.usage.activeProjects} /{' '}
                                {subscriptionState.limits.max_active_projects ?? 'Korlátlan'}
                            </div>
                        </div>
                        <div className="rounded-lg border p-3">
                            <div className="text-xs text-muted-foreground">Havi import kötegek</div>
                            <div className="mt-1 font-mono text-lg font-bold">
                                {subscriptionState.usage.monthlyImports} /{' '}
                                {subscriptionState.limits.max_monthly_imports ?? 'Korlátlan'}
                            </div>
                        </div>
                        <div className="rounded-lg border p-3">
                            <div className="text-xs text-muted-foreground">Aktív csapattagok</div>
                            <div className="mt-1 font-mono text-lg font-bold">
                                {subscriptionState.usage.activeMembers} /{' '}
                                {subscriptionState.limits.max_members ?? 'Korlátlan'}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-4 lg:grid-cols-3">
                    {plans.map((plan) => {
                        const isCurrent = subscriptionState.planKey === plan.key;
                        const price =
                            interval === 'yearly' ? plan.yearlyPriceHuf : plan.monthlyPriceHuf;

                        return (
                            <Card
                                key={plan.key}
                                className={plan.key === 'growth' ? 'border-primary shadow-sm' : ''}
                            >
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-lg">{plan.name}</CardTitle>
                                        {plan.key === 'growth' && <Badge>Ajánlott</Badge>}
                                    </div>
                                    <div className="pt-2">
                                        <span className="font-mono text-2xl font-bold">
                                            {formatHuf(price)}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {' '}
                                            + ÁFA / {interval === 'yearly' ? 'év' : 'hó'}
                                        </span>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <ul className="space-y-2 text-xs">
                                        <li className="flex items-center gap-2">
                                            <Check className="size-4 text-primary" />
                                            <span>
                                                Aktív projektek:{' '}
                                                <strong>
                                                    {plan.limits.max_active_projects ?? 'Korlátlan'}
                                                </strong>
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <Check className="size-4 text-primary" />
                                            <span>
                                                Havi CSV / Excel import:{' '}
                                                <strong>
                                                    {plan.limits.max_monthly_imports ?? 'Korlátlan'}
                                                </strong>
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <Check className="size-4 text-primary" />
                                            <span>
                                                Felhasználók:{' '}
                                                <strong>
                                                    {plan.limits.max_members ?? 'Korlátlan'} fő
                                                </strong>
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <Check className="size-4 text-primary" />
                                            <span>
                                                Devizakezelés:{' '}
                                                <strong>
                                                    {plan.limits.multi_currency
                                                        ? 'Multi-currency (EUR + HUF)'
                                                        : '1 alapdeviza'}
                                                </strong>
                                            </span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <Check className="size-4 text-primary" />
                                            <span>
                                                Vezetői havi összefoglaló e-mail:{' '}
                                                <strong>
                                                    {plan.limits.scheduled_executive_digest
                                                        ? 'Igen'
                                                        : 'Nem'}
                                                </strong>
                                            </span>
                                        </li>
                                    </ul>

                                    <Button
                                        type="button"
                                        className="w-full"
                                        variant={isCurrent ? 'secondary' : 'default'}
                                        disabled={isCurrent}
                                        onClick={() => handleSelectPlan(plan.key)}
                                    >
                                        <CreditCard className="mr-1.5 size-4" />
                                        {isCurrent ? 'Jelenlegi csomag' : `${plan.name} választása`}
                                    </Button>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <ShieldCheck className="size-4 text-primary" />
                            Céges számlázási adatok (NAV / Számlázz.hu / Billingo)
                        </CardTitle>
                        <CardDescription>
                            A sikeres Stripe terhelések után ezekre az adatokra készül az elektronikus számla.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSaveDetails} className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium">Számlázási e-mail *</label>
                                <Input
                                    type="email"
                                    value={detailsForm.data.billing_email}
                                    onChange={(e) =>
                                        detailsForm.setData('billing_email', e.target.value)
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium">Adószám / EU VAT ID</label>
                                <Input
                                    placeholder="12345678-2-41 vagy HU12345678"
                                    value={detailsForm.data.tax_id}
                                    onChange={(e) => detailsForm.setData('tax_id', e.target.value)}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium">Székhely / Számlázási cím</label>
                                <Input
                                    placeholder="1134 Budapest, Váci út 45."
                                    value={detailsForm.data.billing_address}
                                    onChange={(e) =>
                                        detailsForm.setData('billing_address', e.target.value)
                                    }
                                />
                            </div>
                            <div className="flex justify-end sm:col-span-3">
                                <Button type="submit" disabled={detailsForm.processing}>
                                    {detailsForm.processing ? 'Mentés...' : 'Számlázási adatok mentése'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
