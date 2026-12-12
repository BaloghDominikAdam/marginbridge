import { Globe } from 'lucide-react';
import { useI18n } from '@/i18n/I18nContext';
import { SupportedLocale } from '@/i18n/types';

const LOCALE_OPTIONS: { code: SupportedLocale; label: string }[] = [
    { code: 'hu', label: 'HU' },
    { code: 'en', label: 'EN' },
    { code: 'de', label: 'DE' },
];

export function LanguageSwitcher() {
    const { locale, setLocale } = useI18n();

    return (
        <div
            className="inline-flex items-center gap-1 rounded-lg border bg-muted/60 p-0.5"
            role="group"
            aria-label="Language switcher"
        >
            <Globe className="ml-1.5 size-3.5 text-muted-foreground" />
            {LOCALE_OPTIONS.map((opt) => (
                <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLocale(opt.code)}
                    className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                        locale === opt.code
                            ? 'bg-background text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}