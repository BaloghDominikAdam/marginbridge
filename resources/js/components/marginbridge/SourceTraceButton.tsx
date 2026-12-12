import { FileSpreadsheet, SearchCheck } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useI18n } from '@/i18n/I18nContext';
import { SourceProvenance } from '@/types/marginbridge';

interface SourceTraceButtonProps {
    label?: string;
    metricTitle: string;
    metricValue: string;
    provenance: SourceProvenance;
}

export function SourceTraceButton({
    label,
    metricTitle,
    metricValue,
    provenance,
}: SourceTraceButtonProps) {
    const [open, setOpen] = useState(false);
    const { t, formatDate } = useI18n();

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                    <SearchCheck className="h-3.5 w-3.5" />
                    <span>{label ?? t.common.sourceButton}</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base">
                        <FileSpreadsheet className="h-4 w-4 text-primary" />
                        {t.provenance.dialogTitle}
                    </DialogTitle>
                    <DialogDescription>
                        {t.provenance.dialogDesc}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 rounded-lg border bg-muted/40 p-3 text-sm">
                    <div className="flex items-center justify-between border-b pb-2">
                        <span className="text-muted-foreground">{t.provenance.metricLabel}</span>
                        <span className="font-medium">{metricTitle}</span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                        <span className="text-muted-foreground">{t.provenance.valueLabel}</span>
                        <span className="font-semibold">{metricValue}</span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                        <span className="text-muted-foreground">{t.provenance.fileNameLabel}</span>
                        <span className="font-mono text-xs font-medium">{provenance.fileName}</span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                        <span className="text-muted-foreground">{t.provenance.batchIdLabel}</span>
                        <Badge variant="outline" className="font-mono text-xs">
                            {provenance.importBatchId}
                        </Badge>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                        <span className="text-muted-foreground">{t.provenance.rowNumberLabel}</span>
                        <span className="font-mono font-medium">#{provenance.rowNumber}</span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                        <span className="text-muted-foreground">{t.provenance.externalRefLabel}</span>
                        <span className="font-mono text-xs">
                            {provenance.externalRef ?? t.provenance.noExternalRef}
                        </span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-2">
                        <span className="text-muted-foreground">{t.provenance.mappingTemplateLabel}</span>
                        <span className="text-xs">{provenance.mappingTemplateName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">{t.provenance.importedAtLabel}</span>
                        <span className="text-xs">{formatDate(provenance.importedAt)}</span>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}