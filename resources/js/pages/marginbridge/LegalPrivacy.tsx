import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Layers } from 'lucide-react';
import { LanguageSwitcher } from '@/components/marginbridge/LanguageSwitcher';
import { useI18n } from '@/i18n/I18nContext';

export default function LegalPrivacy() {
    const { locale, t } = useI18n();

    return (
        <>
            <Head title={`${t.welcome.footerPrivacy} – ${t.common.appName}`} />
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
                            ? 'Privacy Policy & GDPR Data Processing (DPA)'
                            : locale === 'de'
                              ? 'Datenschutzerklärung & Auftragsverarbeitung (DSGVO)'
                              : 'Adatkezelési Tájékoztató és Adatfeldolgozói Szerződés (GDPR)'}
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Az Európai Parlament és a Tanács (EU) 2016/679 rendelete (GDPR) alapján
                    </p>

                    <div className="space-y-5 text-sm leading-relaxed text-muted-foreground">
                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-foreground">
                                1. Adatkezelői és Adatfeldolgozói szerepkörök
                            </h2>
                            <p>
                                A fiókregisztrációval és előfizetéssel kapcsolatos kapcsolattartói
                                és számlázási adatok tekintetében a MarginBridge adatkezelőként jár
                                el. A Megrendelő által a rendszerbe feltöltött projekt-, számla- és
                                dolgozói azonosító adatok tekintetében a Megrendelő minősül
                                Adatkezelőnek, a MarginBridge pedig kizárólag Adatfeldolgozóként
                                jár el (GDPR 28. cikk).
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-foreground">
                                2. Adatbiztonság és többbérlős (Multi-tenant) izoláció
                            </h2>
                            <p>
                                Minden szervezet pénzügyi és projektadatai logikailag szigorúan
                                elkülönítve (`organization_id` alapú hozzáférés-vezérléssel),
                                titkosított HTTPS kapcsolaton keresztül és EU-s adatközpontban
                                tárolt PostgreSQL adatbázisban kerülnek rögzítésre. A fizetési
                                kártyaadatokat kizárólag a PCI-DSS Level 1 minősítésű Stripe kezeli.
                            </p>
                        </section>

                        <section className="space-y-2">
                            <h2 className="text-base font-semibold text-foreground">
                                3. Érintetti jogok és adattörlés
                            </h2>
                            <p>
                                Az érintettek jogosultak személyes adataikhoz hozzáférni, azok
                                helyesbítését, törlését vagy hordozhatóságát kérni. A fiók
                                megszüntetésekor a szervezethez tartozó valamennyi feltöltött
                                állomány és rekord véglegesen törlésre kerül.
                            </p>
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}
