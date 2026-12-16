import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Layers } from 'lucide-react';
import { LanguageSwitcher } from '@/components/marginbridge/LanguageSwitcher';
import { useI18n } from '@/i18n/I18nContext';

export default function LegalTerms() {
    const { locale, t } = useI18n();

    return (
        <>
            <Head title={`${t.welcome.footerTerms} – ${t.common.appName}`} />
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
                            ? 'Terms of Service (B2B SaaS)'
                            : locale === 'de'
                              ? 'Allgemeine Geschäftsbedingungen (B2B SaaS)'
                              : 'Általános Szerződési Feltételek (ÁSZF)'}
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Hatályos: 2027. január 1-től · Kizárólag üzleti (B2B) felhasználók részére
                    </p>

                    <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-foreground">
                                1. A szolgáltatás tárgya és jellege
                            </h2>
                            <p>
                                A MarginBridge egy felhőalapú B2B projektpénzügyi kontrolling és
                                árréselemző szoftverszolgáltatás (SaaS). A rendszer a Megrendelő
                                által feltöltött munkaidő-, számla- és költségexportok (CSV, .xlsx)
                                alapján vezetői döntéstámogató kimutatásokat készít. A szolgáltatás
                                nem minősül számviteli vagy könyvviteli szoftvernek, és nem
                                helyettesíti a hivatalos könyvelést vagy adótanácsadást.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-foreground">
                                2. 14 napos próbaidőszak és előfizetési csomagok
                            </h2>
                            <p>
                                Minden újonnan regisztrált szervezet 14 napos díjmentes
                                próbaidőszakot kap (legfeljebb 5 aktív projekt erejéig). A próbaidő
                                lejárta után aktív Stripe előfizetés (Starter, Growth vagy Scale)
                                hiányában a munkaterület csak olvasható módba vált: a meglévő adatok
                                megtekinthetők és exportálhatók, új adatok rögzítése azonban
                                szünetel.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-foreground">
                                3. Számlázás, lemondás és adatexport
                            </h2>
                            <p>
                                Az előfizetési díjak havi vagy éves ciklusban, előre esedékesek. A
                                Megrendelő az előfizetést bármikor lemondhatja a Stripe
                                Ügyfélportálon keresztül; a lemondás az aktuális számlázási időszak
                                végén lép hatályba. A Megrendelő adatai felett teljes
                                tulajdonjoggal rendelkezik, és azokat bármikor CSV vagy PDF
                                formátumban exportálhatja.
                            </p>
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}
