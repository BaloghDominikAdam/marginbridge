import { Layers } from 'lucide-react';
import { useI18n } from '@/i18n/I18nContext';

export default function AppLogo() {
    const { t } = useI18n();

    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Layers className="size-4" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-semibold">
                    {t.common.appName}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                    {t.common.appTagline}
                </span>
            </div>
        </>
    );
}