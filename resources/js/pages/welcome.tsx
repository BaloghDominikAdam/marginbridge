import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, FileSpreadsheet, Layers, ShieldCheck } from 'lucide-react';
import { LanguageSwitcher } from '@/components/marginbridge/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/I18nContext';
import { login } from '@/routes';

export default function Welcome() {
    const { auth } = usePage<{ auth: { user: unknown } }>().props;
    const { t } = useI18n();

    return (
        <>
            <Head title={t.welcome.pageTitle} />
            <div className="flex min-h-screen flex-col bg-background text-foreground">
                <header className="border-b">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <Layers className="size-5" />
                            </div>
                            <div>
                                <div className="text-base font-semibold leading-none">
                                    {t.common.appName}
                                </div>
                                <div className="mt-1 text-xs text-muted-foreground">
                                    {t.welcome.headerSubtitle}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3">
                            <LanguageSwitcher />
                            {auth?.user ? (
                                <Button asChild>
                                    <Link href="/dashboard">
                                        {t.welcome.goToDashboard}
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button variant="ghost" asChild className="hidden sm:inline-flex">
                                        <Link href={login()}>{t.welcome.login}</Link>
                                    </Button>
                                    <Button asChild>
                                        <a href="/demo-login">
                                            {t.welcome.openDemo}
                                            <ArrowRight className="ml-2 size-4" />
                                        </a>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto flex max-w-6xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
                    <div className="max-w-3xl space-y-6">
                        <div className="inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                            <ShieldCheck className="size-3.5 text-primary" />
                            {t.welcome.heroBadge}
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                            {t.welcome.heroTitle}
                        </h1>

                        <p className="text-base text-muted-foreground sm:text-lg">
                            {t.welcome.heroSubtitle}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <Button size="lg" asChild>
                                <a href="/demo-login">
                                    {t.welcome.startDemoCta}
                                    <ArrowRight className="ml-2 size-4" />
                                </a>
                            </Button>
                            <Button size="lg" variant="outline" asChild>
                                <Link href={login()}>{t.welcome.loginAccountCta}</Link>
                            </Button>
                        </div>

                        <div className="grid gap-4 pt-8 sm:grid-cols-3">
                            <div className="rounded-xl border bg-card p-4">
                                <FileSpreadsheet className="mb-2 size-5 text-primary" />
                                <h2 className="font-semibold">{t.welcome.feature1Title}</h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.welcome.feature1Desc}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-card p-4">
                                <CheckCircle2 className="mb-2 size-5 text-primary" />
                                <h2 className="font-semibold">{t.welcome.feature2Title}</h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.welcome.feature2Desc}
                                </p>
                            </div>
                            <div className="rounded-xl border bg-card p-4">
                                <ShieldCheck className="mb-2 size-5 text-primary" />
                                <h2 className="font-semibold">{t.welcome.feature3Title}</h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t.welcome.feature3Desc}
                                </p>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}