import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { de } from './locales/de';
import { en } from './locales/en';
import { hu } from './locales/hu';
import { SupportedLocale, TranslationDictionary } from './types';

const STORAGE_KEY = 'marginbridge_locale';

const DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
    hu,
    en,
    de,
};

const INTL_LOCALES: Record<SupportedLocale, string> = {
    hu: 'hu-HU',
    en: 'en-US',
    de: 'de-DE',
};

interface I18nContextValue {
    locale: SupportedLocale;
    setLocale: (locale: SupportedLocale) => void;
    t: TranslationDictionary;
    formatCurrency: (amount: number | null, currency?: string) => string;
    formatNumber: (value: number | null, maximumFractionDigits?: number) => string;
    formatPercent: (value: number | null) => string;
    formatDate: (isoDateOrDateTime: string | null) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLocale(): SupportedLocale {
    if (typeof window === 'undefined') {
        return 'hu';
    }
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'hu' || saved === 'en' || saved === 'de') {
        return saved;
    }
    return 'hu';
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
    const [locale, setLocaleState] = useState<SupportedLocale>(getInitialLocale);

    const setLocale = useCallback((nextLocale: SupportedLocale) => {
        setLocaleState(nextLocale);
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(STORAGE_KEY, nextLocale);
            document.documentElement.lang = nextLocale;
        }
    }, []);

    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = locale;
        }
    }, [locale]);

    const t = DICTIONARIES[locale];
    const intlLocale = INTL_LOCALES[locale];

    const formatCurrency = useCallback(
        (amount: number | null, currency: string = 'EUR'): string => {
            if (amount === null) {
                return DICTIONARIES[locale].common.missingData;
            }
            return new Intl.NumberFormat(intlLocale, {
                style: 'currency',
                currency,
                maximumFractionDigits: 0,
            }).format(amount);
        },
        [locale, intlLocale],
    );

    const formatNumber = useCallback(
        (value: number | null, maximumFractionDigits: number = 1): string => {
            if (value === null) {
                return DICTIONARIES[locale].common.missingData;
            }
            return new Intl.NumberFormat(intlLocale, {
                maximumFractionDigits,
            }).format(value);
        },
        [locale, intlLocale],
    );

    const formatPercent = useCallback(
        (value: number | null): string => {
            if (value === null) {
                return DICTIONARIES[locale].common.notCalculable;
            }
            return new Intl.NumberFormat(intlLocale, {
                style: 'percent',
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
            }).format(value / 100);
        },
        [locale, intlLocale],
    );

    const formatDate = useCallback(
        (isoDateOrDateTime: string | null): string => {
            if (!isoDateOrDateTime) {
                return DICTIONARIES[locale].common.missingData;
            }
            const parsed = new Date(isoDateOrDateTime.replace(' ', 'T'));
            if (Number.isNaN(parsed.getTime())) {
                return isoDateOrDateTime;
            }
            const hasTime = isoDateOrDateTime.includes(':');
            return new Intl.DateTimeFormat(intlLocale, {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                ...(hasTime ? { hour: '2-digit', minute: '2-digit' } : {}),
            }).format(parsed);
        },
        [locale, intlLocale],
    );

    const contextValue = useMemo<I18nContextValue>(
        () => ({
            locale,
            setLocale,
            t,
            formatCurrency,
            formatNumber,
            formatPercent,
            formatDate,
        }),
        [locale, setLocale, t, formatCurrency, formatNumber, formatPercent, formatDate],
    );

    return <I18nContext.Provider value={contextValue}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
    const ctx = useContext(I18nContext);
    if (!ctx) {
        throw new Error('useI18n must be used within an I18nProvider');
    }
    return ctx;
}