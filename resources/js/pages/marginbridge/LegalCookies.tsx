import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Layers } from 'lucide-react';
import { LanguageSwitcher } from '@/components/marginbridge/LanguageSwitcher';
import { useI18n } from '@/i18n/I18nContext';

export default function LegalCookies() {
    const { locale, t } = useI18n();

    return (
        <>
            <Head title={`${t.welcome.footerCookies} – ${t.common.appName}`} />
            <div className="min-h-screen bg-background text-foreground">
                <header className="border-b">
                    <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
                        <Link href="/" className="flex items-center gap-2 font-semibold">
                            <Layers className="size-5 text-primary" />
                            <span>{t.common.appName}</span>
                        </Link>
                        <LanguageSwitcher />
                    </div>
                </header>

                <main className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-3.5" />
                        {t.common.back}
                    </Link>

                    <h1 className="text-3xl font-bold tracking-tight">
                        {locale === 'en'
                            ? 'Cookie & Local Storage Policy'
                            : locale === 'de'
                              ? 'Cookie- und Speicher-Richtlinie'
                              : 'Süti (Cookie) és Helyi Tároló Tájékoztató'}
                    </h1>

                    <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-foreground">
                                1. Munkamenet és biztonsági sütik (Feltétlenül szükséges)
                            </h2>
                            <p>
                                A MarginBridge kizárólag a biztonságos bejelentkezéshez
                                (`marginbridge_session`), a CSRF támadások elleni védelemhez
                                (`XSRF-TOKEN`), valamint a kiválasztott felületi nyelv
                                (`marginbridge_locale`) és megjelenési téma megjegyzéséhez használ
                                sütiket és böngészőbeli helyi tárolót.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-foreground">
                                2. Harmadik féltől származó reklámsütik hiánya
                            </h2>
                            <p>
                                Az alkalmazás nem használ harmadik féltől származó hirdetési vagy
                                követő (tracking) sütiket. Előfizetés indításakor a Stripe fizetési
                                felülete kizárólag a tranzakció biztonságos lebonyolításához
                                szükséges technikai sütiket alkalmazza.
                            </p>
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}
