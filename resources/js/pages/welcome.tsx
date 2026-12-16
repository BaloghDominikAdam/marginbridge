import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    Building2,
    Check,
    CheckCircle2,
    Clock,
    FileSpreadsheet,
    Layers,
    Lock,
    ShieldCheck,
    Sparkles,
    TrendingUp,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { LanguageSwitcher } from '@/components/marginbridge/LanguageSwitcher';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/I18nContext';
import { login, register } from '@/routes';

const CHART_SERIES = {
    eur: {
        marginRate: '26,4%',
        delta: '+4,8%',
        months: [
            { m: '07', rev: 112, cost: 89, margin: 20.5, unbilled: 4.2 },
            { m: '08', rev: 124, cost: 95, margin: 23.4, unbilled: 3.1 },
            { m: '09', rev: 118, cost: 92, margin: 22.0, unbilled: 5.0 },
            { m: '10', rev: 138, cost: 102, margin: 26.1, unbilled: 2.4 },
            { m: '11', rev: 146, cost: 108, margin: 26.0, unbilled: 1.9 },
            { m: '12', rev: 159, cost: 117, margin: 26.4, unbilled: 1.2 },
        ],
        unit: 'k €',
    },
    huf: {
        marginRate: '23,8%',
        delta: '+3,6%',
        months: [
            { m: '07', rev: 41.2, cost: 33.1, margin: 19.7, unbilled: 1.8 },
            { m: '08', rev: 45.8, cost: 35.9, margin: 21.6, unbilled: 1.4 },
            { m: '09', rev: 48.0, cost: 37.8, margin: 21.3, unbilled: 2.1 },
            { m: '10', rev: 52.4, cost: 40.3, margin: 23.1, unbilled: 1.1 },
            { m: '11', rev: 56.1, cost: 42.9, margin: 23.5, unbilled: 0.9 },
            { m: '12', rev: 61.5, cost: 46.9, margin: 23.8, unbilled: 0.6 },
        ],
        unit: 'M Ft',
    },
};

export default function Welcome() {
    const { auth } = usePage<{ auth: { user: unknown } }>().props;
    const { locale, t } = useI18n();
    const [billingInterval, setBillingInterval] = useState<'monthly' | 'yearly'>('monthly');
    const [currency, setCurrency] = useState<'eur' | 'huf'>('eur');
    const [activeIdx, setActiveIdx] = useState<number>(5);

    const series = CHART_SERIES[currency];
    const selected = series.months[activeIdx] ?? series.months[5];
    const realizedNet = +(selected.rev - selected.cost).toFixed(1);

    // SVG coordinate helpers (viewBox 440 x 175)
    const maxVal = currency === 'eur' ? 175 : 68;
    const svgW = 440;
    const svgH = 175;
    const padX = 22;
    const padTop = 18;
    const padBot = 24;
    const plotW = svgW - padX * 2;
    const plotH = svgH - padTop - padBot;

    const getX = (i: number) => padX + (i / (series.months.length - 1)) * plotW;
    const getY = (val: number) => padTop + plotH - (val / maxVal) * plotH;

    const revPoints = series.months.map((d, i) => ({ x: getX(i), y: getY(d.rev) }));
    const costPoints = series.months.map((d, i) => ({ x: getX(i), y: getY(d.cost) }));

    const buildSmoothPath = (pts: Array<{ x: number; y: number }>) => {
        if (pts.length === 0) return '';
        let d = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[i];
            const p1 = pts[i + 1];
            const midX = (p0.x + p1.x) / 2;
            d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
        }
        return d;
    };

    const revLinePath = buildSmoothPath(revPoints);
    const costLinePath = buildSmoothPath(costPoints);
    const revAreaPath = `${revLinePath} L ${revPoints[revPoints.length - 1].x} ${svgH - padBot} L ${revPoints[0].x} ${svgH - padBot} Z`;

    const formatHuf = (amount: number) => {
        const intl = locale === 'en' ? 'en-US' : locale === 'de' ? 'de-DE' : 'hu-HU';
        return new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }).format(amount) + ' Ft';
    };

    const plans = [
        {
            key: 'starter' as const,
            name: 'Starter',
            tagline: t.welcome.starterTagline,
            monthlyHuf: 19900,
            yearlyHuf: 199000,
            featured: false,
            highlights: t.welcome.starterFeatures,
        },
        {
            key: 'growth' as const,
            name: 'Growth',
            tagline: t.welcome.growthTagline,
            monthlyHuf: 44900,
            yearlyHuf: 449000,
            featured: true,
            highlights: t.welcome.growthFeatures,
        },
        {
            key: 'scale' as const,
            name: 'Scale',
            tagline: t.welcome.scaleTagline,
            monthlyHuf: 89900,
            yearlyHuf: 899000,
            featured: false,
            highlights: t.welcome.scaleFeatures,
        },
    ];

    return (
        <>
            <Head title={t.welcome.pageTitle} />
            <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-primary/15">
                {/* Sticky Header */}
                <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                                <Layers className="size-5" />
                            </div>
                            <div>
                                <div className="text-base font-semibold leading-none tracking-tight">
                                    {t.common.appName}
                                </div>
                                <div className="mt-1 hidden text-[11px] text-muted-foreground sm:block">
                                    {t.welcome.headerSubtitle}
                                </div>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
                            <a href="#workflow" className="transition hover:text-foreground">
                                {t.welcome.navWorkflow}
                            </a>
                            <a href="#pricing" className="transition hover:text-foreground">
                                {t.welcome.navPricing}
                            </a>
                            <a href="#faq" className="transition hover:text-foreground">
                                {t.welcome.navFaq}
                            </a>
                        </nav>

                        <div className="flex items-center gap-2 sm:gap-3">
                            <LanguageSwitcher />
                            {auth?.user ? (
                                <Button size="sm" asChild>
                                    <Link href="/dashboard">
                                        {t.welcome.goToDashboard}
                                        <ArrowRight className="ml-1.5 size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        asChild
                                        className="hidden sm:inline-flex"
                                    >
                                        <Link href={login()}>{t.welcome.login}</Link>
                                    </Button>
                                    <Button size="sm" asChild>
                                        <Link href={register()}>
                                            {t.welcome.startTrial}
                                            <ArrowRight className="ml-1.5 size-4" />
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1">
                    {/* Hero Section */}
                    <section className="relative overflow-hidden border-b py-14 sm:py-20">
                        <div className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl">
                            <div className="mx-auto h-80 w-[46rem] rounded-full bg-gradient-to-tr from-primary/15 via-emerald-500/10 to-cyan-500/15 opacity-75" />
                        </div>

                        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
                            <div className="space-y-6 lg:col-span-6">
                                <div className="inline-flex items-center gap-2 rounded-full border bg-muted/60 px-3.5 py-1 text-xs font-medium text-muted-foreground">
                                    <ShieldCheck className="size-3.5 text-primary" />
                                    {t.welcome.heroBadge}
                                </div>

                                <h1 className="text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.12]">
                                    {t.welcome.heroTitle}
                                </h1>

                                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                                    {t.welcome.heroSubtitle}
                                </p>

                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    {auth?.user ? (
                                        <Button size="lg" asChild>
                                            <Link href="/dashboard">
                                                {t.welcome.goToDashboard}
                                                <ArrowRight className="ml-2 size-4" />
                                            </Link>
                                        </Button>
                                    ) : (
                                        <>
                                            <Button size="lg" asChild>
                                                <Link href={register()}>
                                                    {t.welcome.primaryCta}
                                                    <ArrowRight className="ml-2 size-4" />
                                                </Link>
                                            </Button>
                                            <Button size="lg" variant="outline" asChild>
                                                <Link href={login()}>{t.welcome.secondaryCta}</Link>
                                            </Button>
                                        </>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5">
                                        <CheckCircle2 className="size-3.5 text-emerald-500" />
                                        {t.welcome.trustNoCard}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <CheckCircle2 className="size-3.5 text-emerald-500" />
                                        {t.welcome.trustFormats}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <CheckCircle2 className="size-3.5 text-emerald-500" />
                                        {t.welcome.trustAudit}
                                    </span>
                                </div>
                            </div>

                            {/* Interactive Smooth SVG Area Curve + Margin Bridge Waterfall */}
                            <div className="lg:col-span-6">
                                <div className="relative rounded-2xl border bg-card/95 p-5 shadow-xl backdrop-blur-xs sm:p-6">
                                    <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
                                        <div>
                                            <div className="text-xs font-semibold text-foreground">
                                                {t.welcome.chartTitle}
                                            </div>
                                            <div className="mt-0.5 text-[11px] text-muted-foreground">
                                                {t.welcome.chartSubtitle}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                <TrendingUp className="size-3.5" />
                                                {selected.margin}% {t.welcome.chartMarginLabel}
                                            </span>
                                            <div className="inline-flex rounded-lg border bg-muted p-0.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrency('eur')}
                                                    className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-medium transition ${
                                                        currency === 'eur'
                                                            ? 'bg-background text-foreground shadow-2xs'
                                                            : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                                >
                                                    EUR
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrency('huf')}
                                                    className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-medium transition ${
                                                        currency === 'huf'
                                                            ? 'bg-background text-foreground shadow-2xs'
                                                            : 'text-muted-foreground hover:text-foreground'
                                                    }`}
                                                >
                                                    HUF
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Smooth Bezier SVG Area Chart */}
                                    <div className="mt-4">
                                        <div className="mb-2 flex items-center justify-between text-[11px]">
                                            <div className="flex items-center gap-4">
                                                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                                    <span className="h-0.5 w-3.5 rounded-full bg-primary" />
                                                    {t.welcome.chartRevenueLegend}
                                                </span>
                                                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                                    <span className="h-0.5 w-3.5 rounded-full bg-emerald-500" />
                                                    {t.welcome.chartCostLegend}
                                                </span>
                                            </div>
                                            <span className="font-mono text-muted-foreground">
                                                2026 / {selected.m}
                                            </span>
                                        </div>

                                        <div className="rounded-xl border bg-muted/20 p-2">
                                            <svg
                                                viewBox={`0 0 ${svgW} ${svgH}`}
                                                className="h-44 w-full overflow-visible"
                                            >
                                                <defs>
                                                    <linearGradient
                                                        id="mbRevGrad"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="currentColor"
                                                            stopOpacity="0.22"
                                                            className="text-primary"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="currentColor"
                                                            stopOpacity="0.0"
                                                            className="text-primary"
                                                        />
                                                    </linearGradient>
                                                </defs>

                                                {[0.25, 0.5, 0.75, 1].map((ratio) => {
                                                    const y = padTop + plotH * (1 - ratio);
                                                    return (
                                                        <line
                                                            key={ratio}
                                                            x1={padX}
                                                            y1={y}
                                                            x2={svgW - padX}
                                                            y2={y}
                                                            stroke="currentColor"
                                                            strokeDasharray="3 4"
                                                            className="text-border opacity-60"
                                                        />
                                                    );
                                                })}

                                                {/* Active vertical guideline */}
                                                <line
                                                    x1={revPoints[activeIdx].x}
                                                    y1={padTop}
                                                    x2={revPoints[activeIdx].x}
                                                    y2={svgH - padBot}
                                                    stroke="currentColor"
                                                    strokeWidth="1.5"
                                                    className="text-primary/40"
                                                />

                                                {/* Area & Curves */}
                                                <path d={revAreaPath} fill="url(#mbRevGrad)" />
                                                <path
                                                    d={costLinePath}
                                                    fill="none"
                                                    stroke="#10b981"
                                                    strokeWidth="2.2"
                                                    strokeDasharray="5 3"
                                                />
                                                <path
                                                    d={revLinePath}
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2.8"
                                                    className="text-primary"
                                                />

                                                {/* Interactive Data Nodes */}
                                                {series.months.map((d, i) => {
                                                    const rx = revPoints[i].x;
                                                    const ry = revPoints[i].y;
                                                    const cy = costPoints[i].y;
                                                    const isSel = i === activeIdx;

                                                    return (
                                                        <g
                                                            key={d.m}
                                                            className="cursor-pointer"
                                                            onMouseEnter={() => setActiveIdx(i)}
                                                            onClick={() => setActiveIdx(i)}
                                                        >
                                                            <rect
                                                                x={rx - 24}
                                                                y={padTop}
                                                                width={48}
                                                                height={plotH + padBot}
                                                                fill="transparent"
                                                            />
                                                            <circle
                                                                cx={rx}
                                                                cy={cy}
                                                                r={isSel ? 4.5 : 3}
                                                                fill="#10b981"
                                                            />
                                                            <circle
                                                                cx={rx}
                                                                cy={ry}
                                                                r={isSel ? 6 : 3.5}
                                                                className="fill-primary stroke-background"
                                                                strokeWidth="2"
                                                            />
                                                            <text
                                                                x={rx}
                                                                y={svgH - 6}
                                                                textAnchor="middle"
                                                                className={`font-mono text-[10px] ${
                                                                    isSel
                                                                        ? 'fill-foreground font-bold'
                                                                        : 'fill-muted-foreground'
                                                                }`}
                                                            >
                                                                {d.m}. hó
                                                            </text>
                                                        </g>
                                                    );
                                                })}
                                            </svg>
                                        </div>
                                    </div>

                                    {/* Margin Bridge Waterfall Breakdown */}
                                    <div className="mt-4">
                                        <div className="mb-2 text-[11px] font-medium text-muted-foreground">
                                            {t.welcome.chartWaterfallTitle}
                                        </div>
                                        <div className="grid grid-cols-4 gap-2">
                                            <div className="rounded-xl border bg-background/80 p-2.5">
                                                <div className="text-[10px] text-muted-foreground">
                                                    {t.welcome.chartContractLabel}
                                                </div>
                                                <div className="mt-0.5 font-mono text-xs font-bold sm:text-sm">
                                                    {selected.rev} {series.unit}
                                                </div>
                                            </div>
                                            <div className="rounded-xl border bg-background/80 p-2.5">
                                                <div className="text-[10px] text-muted-foreground">
                                                    {t.welcome.chartDirectCostLabel}
                                                </div>
                                                <div className="mt-0.5 font-mono text-xs font-bold text-rose-600 dark:text-rose-400 sm:text-sm">
                                                    -{selected.cost} {series.unit}
                                                </div>
                                            </div>
                                            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-2.5">
                                                <div className="text-[10px] text-amber-700 dark:text-amber-300">
                                                    {t.welcome.chartUnbilledLeakLabel}
                                                </div>
                                                <div className="mt-0.5 font-mono text-xs font-bold text-amber-700 dark:text-amber-300 sm:text-sm">
                                                    +{selected.unbilled} {series.unit}
                                                </div>
                                            </div>
                                            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                                                <div className="text-[10px] text-emerald-700 dark:text-emerald-300">
                                                    {t.welcome.chartNetMarginLabel}
                                                </div>
                                                <div className="mt-0.5 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300 sm:text-sm">
                                                    {realizedNet} {series.unit}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 3-Step Workflow Section */}
                    <section id="workflow" className="border-b py-16">
                        <div className="mx-auto max-w-6xl px-4 sm:px-6">
                            <div className="max-w-2xl">
                                <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                                    {t.welcome.workflowEyebrow}
                                </div>
                                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                                    {t.welcome.workflowTitle}
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                                    {t.welcome.workflowSubtitle}
                                </p>
                            </div>

                            <div className="mt-10 grid gap-6 md:grid-cols-3">
                                <div className="rounded-2xl border bg-card p-6">
                                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <FileSpreadsheet className="size-5" />
                                    </div>
                                    <div className="mt-4 font-mono text-xs text-muted-foreground">
                                        {t.welcome.step1Tag}
                                    </div>
                                    <h3 className="mt-1 text-lg font-semibold">
                                        {t.welcome.feature1Title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                        {t.welcome.feature1Desc}
                                    </p>
                                </div>

                                <div className="rounded-2xl border bg-card p-6">
                                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <BarChart3 className="size-5" />
                                    </div>
                                    <div className="mt-4 font-mono text-xs text-muted-foreground">
                                        {t.welcome.step2Tag}
                                    </div>
                                    <h3 className="mt-1 text-lg font-semibold">
                                        {t.welcome.feature2Title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                        {t.welcome.feature2Desc}
                                    </p>
                                </div>

                                <div className="rounded-2xl border bg-card p-6">
                                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                        <ShieldCheck className="size-5" />
                                    </div>
                                    <div className="mt-4 font-mono text-xs text-muted-foreground">
                                        {t.welcome.step3Tag}
                                    </div>
                                    <h3 className="mt-1 text-lg font-semibold">
                                        {t.welcome.feature3Title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                        {t.welcome.feature3Desc}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Pricing Section */}
                    <section id="pricing" className="border-b bg-muted/25 py-16 sm:py-20">
                        <div className="mx-auto max-w-6xl px-4 sm:px-6">
                            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                                        {t.welcome.pricingEyebrow}
                                    </div>
                                    <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                                        {t.welcome.pricingTitle}
                                    </h2>
                                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                                        {t.welcome.pricingSubtitle}
                                    </p>
                                </div>

                                <div className="inline-flex self-start rounded-xl border bg-background p-1 shadow-2xs">
                                    <button
                                        type="button"
                                        onClick={() => setBillingInterval('monthly')}
                                        className={`rounded-lg px-4 py-1.5 text-xs font-medium transition ${
                                            billingInterval === 'monthly'
                                                ? 'bg-primary text-primary-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {t.welcome.billingMonthly}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setBillingInterval('yearly')}
                                        className={`rounded-lg px-4 py-1.5 text-xs font-medium transition ${
                                            billingInterval === 'yearly'
                                                ? 'bg-primary text-primary-foreground shadow-xs'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {t.welcome.billingYearly}
                                    </button>
                                </div>
                            </div>

                            <div className="mt-10 grid gap-6 lg:grid-cols-3">
                                {plans.map((plan) => {
                                    const activePrice =
                                        billingInterval === 'yearly'
                                            ? plan.yearlyHuf
                                            : plan.monthlyHuf;
                                    const monthlyEquivalent =
                                        billingInterval === 'yearly'
                                            ? Math.round(plan.yearlyHuf / 12)
                                            : plan.monthlyHuf;

                                    return (
                                        <div
                                            key={plan.key}
                                            className={`relative flex flex-col justify-between rounded-2xl border bg-card p-6 transition ${
                                                plan.featured
                                                    ? 'border-primary ring-1 ring-primary/20 shadow-md'
                                                    : 'shadow-2xs'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <h3 className="text-xl font-bold">{plan.name}</h3>
                                                    {plan.featured && (
                                                        <Badge className="gap-1">
                                                            <Sparkles className="size-3" />
                                                            {t.welcome.popularBadge}
                                                        </Badge>
                                                    )}
                                                </div>

                                                <p className="mt-2 min-h-[40px] text-xs leading-relaxed text-muted-foreground">
                                                    {plan.tagline}
                                                </p>

                                                <div className="mt-5 border-y py-4">
                                                    <div className="flex items-baseline gap-1.5">
                                                        <span className="font-mono text-3xl font-bold tracking-tight">
                                                            {formatHuf(activePrice)}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {billingInterval === 'yearly'
                                                                ? t.welcome.vatSuffixYear
                                                                : t.welcome.vatSuffixMonth}
                                                        </span>
                                                    </div>
                                                    <div className="mt-1 text-[11px] text-muted-foreground">
                                                        {billingInterval === 'yearly'
                                                            ? `${t.welcome.yearlyEquivalentPrefix} ${formatHuf(monthlyEquivalent)} ${t.welcome.yearlyEquivalentSuffix}`
                                                            : `${t.welcome.monthlyAltPrefix} ${formatHuf(plan.yearlyHuf)} ${t.welcome.vatSuffixYear}`}
                                                    </div>
                                                </div>

                                                <ul className="mt-5 space-y-2.5 text-xs">
                                                    {plan.highlights.map((item) => (
                                                        <li
                                                            key={item}
                                                            className="flex items-start gap-2.5"
                                                        >
                                                            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                                                            <span className="leading-relaxed">
                                                                {item}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            <div className="mt-7 pt-2">
                                                <Button
                                                    className="w-full"
                                                    variant={plan.featured ? 'default' : 'outline'}
                                                    asChild
                                                >
                                                    {auth?.user ? (
                                                        <Link href="/billing">
                                                            {t.welcome.selectPlanCta}
                                                            <ArrowRight className="ml-1.5 size-4" />
                                                        </Link>
                                                    ) : (
                                                        <Link href={register()}>
                                                            {t.welcome.startTrialPlanCta}
                                                            <ArrowRight className="ml-1.5 size-4" />
                                                        </Link>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-8 grid gap-4 rounded-2xl border bg-card p-5 text-xs text-muted-foreground sm:grid-cols-3">
                                <div className="flex items-center gap-3">
                                    <Clock className="size-4 shrink-0 text-primary" />
                                    <span>
                                        <strong className="text-foreground">
                                            {t.welcome.guaranteeTrialTitle}
                                        </strong>{' '}
                                        {t.welcome.guaranteeTrialDesc}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Users className="size-4 shrink-0 text-primary" />
                                    <span>
                                        <strong className="text-foreground">
                                            {t.welcome.guaranteeTeamTitle}
                                        </strong>{' '}
                                        {t.welcome.guaranteeTeamDesc}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Lock className="size-4 shrink-0 text-primary" />
                                    <span>
                                        <strong className="text-foreground">
                                            {t.welcome.guaranteeSecurityTitle}
                                        </strong>{' '}
                                        {t.welcome.guaranteeSecurityDesc}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* FAQ Section */}
                    <section id="faq" className="py-16">
                        <div className="mx-auto max-w-4xl px-4 sm:px-6">
                            <div className="text-center">
                                <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                                    {t.welcome.faqEyebrow}
                                </div>
                                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                                    {t.welcome.faqTitle}
                                </h2>
                            </div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-2">
                                {t.welcome.faqs.map((item) => (
                                    <div key={item.q} className="rounded-2xl border bg-card p-5">
                                        <h3 className="text-sm font-semibold">{item.q}</h3>
                                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                            {item.a}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t bg-muted/20 py-8">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
                        <div className="flex items-center gap-2">
                            <Building2 className="size-4 text-primary" />
                            <span className="font-medium text-foreground">{t.common.appName}</span>
                            <span>· {t.welcome.footerTagline}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            <Link href="/terms" className="hover:text-foreground">
                                {t.welcome.footerTerms}
                            </Link>
                            <Link href="/privacy" className="hover:text-foreground">
                                {t.welcome.footerPrivacy}
                            </Link>
                            <Link href="/cookies" className="hover:text-foreground">
                                {t.welcome.footerCookies}
                            </Link>
                            
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
