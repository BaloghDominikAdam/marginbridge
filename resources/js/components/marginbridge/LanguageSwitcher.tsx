import { Check, ChevronDown, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useI18n } from '@/i18n/I18nContext';
import { SupportedLocale } from '@/i18n/types';

const LOCALE_OPTIONS: { code: SupportedLocale; shortLabel: string; fullName: string }[] = [
    { code: 'hu', shortLabel: 'HU', fullName: 'Magyar' },
    { code: 'en', shortLabel: 'EN', fullName: 'English' },
    { code: 'de', shortLabel: 'DE', fullName: 'Deutsch' },
];

export function LanguageSwitcher() {
    const { locale, setLocale } = useI18n();

    const activeOption =
        LOCALE_OPTIONS.find((opt) => opt.code === locale) ?? LOCALE_OPTIONS[0];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 px-2.5 text-xs font-medium"
                    aria-label="Select language"
                >
                    <Globe className="size-3.5 text-muted-foreground" />
                    <span>{activeOption.shortLabel}</span>
                    <ChevronDown className="size-3 text-muted-foreground" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
                {LOCALE_OPTIONS.map((opt) => (
                    <DropdownMenuItem
                        key={opt.code}
                        onClick={() => setLocale(opt.code)}
                        className="flex cursor-pointer items-center justify-between text-xs"
                    >
                        <span>
                            {opt.fullName}{' '}
                            <span className="text-muted-foreground">({opt.shortLabel})</span>
                        </span>
                        {locale === opt.code && <Check className="size-3.5 text-primary" />}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}