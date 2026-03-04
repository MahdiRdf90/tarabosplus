import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings2, CalendarClock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import CustomExportModal, { ExportColumn } from "./CustomExportModal";
import ScheduleExportModal from "./ScheduleExportModal";
import { useExportPreferences, ExportPreferences } from "@/hooks/useExportPreferences";

interface ExportDropdownProps {
  onExportPDF: (selectedColumns?: string[]) => void;
  onExportExcel: (selectedColumns?: string[]) => void;
  disabled?: boolean;
  columns?: ExportColumn[];
  tabKey?: keyof ExportPreferences;
  previewData?: any[];
}

export default function ExportDropdown({ 
  onExportPDF, 
  onExportExcel, 
  disabled,
  columns,
  tabKey,
  previewData = []
}: ExportDropdownProps) {
  const { language } = useLanguage();
  const [showModal, setShowModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const { getPreferences, savePreferences, clearPreferences } = useExportPreferences();

  const handleExport = (selectedColumns: string[], format: 'pdf' | 'excel') => {
    if (format === 'pdf') {
      onExportPDF(selectedColumns);
    } else {
      onExportExcel(selectedColumns);
    }
  };

  const savedPreferences = tabKey ? getPreferences(tabKey) : undefined;

  const handleSavePreferences = (columns: string[]) => {
    if (tabKey) {
      savePreferences(tabKey, columns);
    }
  };

  const handleClearPreferences = () => {
    if (tabKey) {
      clearPreferences(tabKey);
    }
  };

  return (
    <>
      <div className="flex gap-1">
        <Button 
          variant="outline" 
          size="sm" 
          disabled={disabled}
          onClick={() => setShowModal(true)}
        >
          <Settings2 className="w-4 h-4 mx-1" />
          {language === 'ar' ? 'تصدير' : 'Export'}
        </Button>
        
        {columns && tabKey && (
          <Button 
            variant="outline" 
            size="sm" 
            disabled={disabled}
            onClick={() => setShowScheduleModal(true)}
            title={language === 'ar' ? 'جدولة التصدير' : 'Schedule Export'}
          >
            <CalendarClock className="w-4 h-4" />
          </Button>
        )}
      </div>

      {columns && (
        <>
          <CustomExportModal
            open={showModal}
            onOpenChange={setShowModal}
            columns={columns}
            onExport={handleExport}
            tabKey={tabKey}
            savedPreferences={savedPreferences}
            onSavePreferences={handleSavePreferences}
            onClearPreferences={handleClearPreferences}
          />
          
          {tabKey && (
            <ScheduleExportModal
              open={showScheduleModal}
              onOpenChange={setShowScheduleModal}
              reportType={tabKey as 'users' | 'opportunities' | 'bookings' | 'enrollments'}
              columns={columns}
              previewData={previewData}
            />
          )}
        </>
      )}
    </>
  );
}
