import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FileText, FileSpreadsheet, Save, RotateCcw } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useToast } from "@/hooks/use-toast";

export interface ExportColumn {
  key: string;
  label: { ar: string; en: string };
  defaultSelected?: boolean;
}

interface CustomExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  columns: ExportColumn[];
  onExport: (selectedColumns: string[], format: 'pdf' | 'excel') => void;
  title?: { ar: string; en: string };
  tabKey?: string;
  savedPreferences?: string[];
  onSavePreferences?: (columns: string[]) => void;
  onClearPreferences?: () => void;
}

export default function CustomExportModal({
  open,
  onOpenChange,
  columns,
  onExport,
  title = { ar: 'تخصيص التصدير', en: 'Customize Export' },
  tabKey,
  savedPreferences,
  onSavePreferences,
  onClearPreferences,
}: CustomExportModalProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  
  const getInitialColumns = () => {
    if (savedPreferences && savedPreferences.length > 0) {
      return savedPreferences;
    }
    return columns.filter(c => c.defaultSelected !== false).map(c => c.key);
  };

  const [selectedColumns, setSelectedColumns] = useState<string[]>(getInitialColumns());
  const [format, setFormat] = useState<'pdf' | 'excel'>('excel');

  // Update selected columns when modal opens or saved preferences change
  useEffect(() => {
    if (open) {
      setSelectedColumns(getInitialColumns());
    }
  }, [open, savedPreferences]);

  const handleColumnToggle = (key: string, checked: boolean) => {
    if (checked) {
      setSelectedColumns(prev => [...prev, key]);
    } else {
      setSelectedColumns(prev => prev.filter(k => k !== key));
    }
  };

  const handleSelectAll = () => {
    setSelectedColumns(columns.map(c => c.key));
  };

  const handleDeselectAll = () => {
    setSelectedColumns([]);
  };

  const handleSaveAsDefault = () => {
    if (onSavePreferences && selectedColumns.length > 0) {
      onSavePreferences(selectedColumns);
      toast({
        title: language === 'ar' ? 'تم الحفظ' : 'Saved',
        description: language === 'ar' 
          ? 'تم حفظ تفضيلات التصدير بنجاح' 
          : 'Export preferences saved successfully',
      });
    }
  };

  const handleResetToDefault = () => {
    if (onClearPreferences) {
      onClearPreferences();
      setSelectedColumns(columns.filter(c => c.defaultSelected !== false).map(c => c.key));
      toast({
        title: language === 'ar' ? 'تم الإعادة' : 'Reset',
        description: language === 'ar' 
          ? 'تم إعادة الإعدادات الافتراضية' 
          : 'Reset to default settings',
      });
    }
  };

  const handleExport = () => {
    if (selectedColumns.length > 0) {
      onExport(selectedColumns, format);
      onOpenChange(false);
    }
  };

  const hasSavedPreferences = savedPreferences && savedPreferences.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {language === 'ar' ? title.ar : title.en}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Format Selection */}
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'صيغة التصدير' : 'Export Format'}</Label>
            <ToggleGroup
              type="single"
              value={format}
              onValueChange={(val) => val && setFormat(val as 'pdf' | 'excel')}
              className="justify-start"
            >
              <ToggleGroupItem value="excel" aria-label="Excel" className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4" />
                Excel
              </ToggleGroupItem>
              <ToggleGroupItem value="pdf" aria-label="PDF" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                PDF
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {/* Column Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>{language === 'ar' ? 'اختر الأعمدة' : 'Select Columns'}</Label>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={handleSelectAll}>
                  {language === 'ar' ? 'تحديد الكل' : 'Select All'}
                </Button>
                <Button variant="ghost" size="sm" onClick={handleDeselectAll}>
                  {language === 'ar' ? 'إلغاء الكل' : 'Deselect All'}
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto p-2 border rounded-md">
              {columns.map((column) => (
                <div key={column.key} className="flex items-center space-x-2 rtl:space-x-reverse">
                  <Checkbox
                    id={column.key}
                    checked={selectedColumns.includes(column.key)}
                    onCheckedChange={(checked) => handleColumnToggle(column.key, !!checked)}
                  />
                  <Label
                    htmlFor={column.key}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {language === 'ar' ? column.label.ar : column.label.en}
                  </Label>
                </div>
              ))}
            </div>

            {hasSavedPreferences && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Save className="w-3 h-3" />
                {language === 'ar' ? 'يتم استخدام التفضيلات المحفوظة' : 'Using saved preferences'}
              </p>
            )}
          </div>

          {selectedColumns.length === 0 && (
            <p className="text-sm text-destructive">
              {language === 'ar' ? 'يرجى اختيار عمود واحد على الأقل' : 'Please select at least one column'}
            </p>
          )}

          {/* Save/Reset Preferences */}
          {onSavePreferences && (
            <div className="flex gap-2 pt-2 border-t">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleSaveAsDefault}
                disabled={selectedColumns.length === 0}
                className="flex-1"
              >
                <Save className="w-4 h-4 mx-1" />
                {language === 'ar' ? 'حفظ كافتراضي' : 'Save as Default'}
              </Button>
              {hasSavedPreferences && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleResetToDefault}
                  className="flex-1"
                >
                  <RotateCcw className="w-4 h-4 mx-1" />
                  {language === 'ar' ? 'إعادة ضبط' : 'Reset'}
                </Button>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button onClick={handleExport} disabled={selectedColumns.length === 0}>
            {language === 'ar' ? 'تصدير' : 'Export'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
