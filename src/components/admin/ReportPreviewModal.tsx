import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Eye, Send, Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ExportColumn } from "./CustomExportModal";

interface ReportPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportType: 'users' | 'opportunities' | 'bookings' | 'enrollments';
  columns: ExportColumn[];
  selectedColumns: string[];
  data: any[];
  onConfirm: () => void;
  loading?: boolean;
}

// Helper to format date
const formatDate = (date: string | null) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-US');
};

// Prepare data based on report type
const prepareReportData = (data: any[], reportType: string): any[] => {
  switch (reportType) {
    case 'users':
      return data.map(p => ({
        name: p.full_name || '-',
        email: p.email || '-',
        role: p.role === 'student' ? 'Student' : 'Organization',
        city: p.city || '-',
        points: p.points || 0,
        level: p.level || 1,
        joined: formatDate(p.created_at),
      }));
    case 'opportunities':
      return data.map(o => ({
        title: o.title || '-',
        type: o.type || '-',
        domain: o.domain || '-',
        city: o.city || '-',
        duration: o.duration_weeks ? `${o.duration_weeks} weeks` : '-',
        spots: `${o.available_spots || 0}/${o.max_spots || 0}`,
        price: o.price ? `${o.price} DZD` : '-',
        status: o.is_active ? 'Active' : 'Inactive',
      }));
    case 'bookings':
      return data.map(b => ({
        trainee: b.profile?.full_name || '-',
        email: b.profile?.email || '-',
        opportunity: b.opportunity?.title || '-',
        field: b.profile?.field_of_study || '-',
        status: b.status || 'pending',
        date: formatDate(b.created_at),
      }));
    case 'enrollments':
      return data.map(e => ({
        course: e.course_title || '-',
        amount: `${e.amount?.toLocaleString() || 0} DZD`,
        payment_status: e.payment_status === 'completed' ? 'Completed' : 'Pending',
        enrolled_at: formatDate(e.enrolled_at),
        completed_at: formatDate(e.completed_at),
      }));
    default:
      return data;
  }
};

export default function ReportPreviewModal({
  open,
  onOpenChange,
  reportType,
  columns,
  selectedColumns,
  data,
  onConfirm,
  loading = false,
}: ReportPreviewModalProps) {
  const { language } = useLanguage();

  const reportTypeLabels: Record<string, { ar: string; en: string }> = {
    users: { ar: 'تقرير المستخدمين', en: 'Users Report' },
    opportunities: { ar: 'تقرير الفرص', en: 'Opportunities Report' },
    bookings: { ar: 'تقرير المتدربين', en: 'Trainees Report' },
    enrollments: { ar: 'تقرير التسجيلات', en: 'Enrollments Report' },
  };

  const activeColumns = useMemo(() => {
    return columns.filter(col => selectedColumns.includes(col.key));
  }, [columns, selectedColumns]);

  const preparedData = useMemo(() => {
    return prepareReportData(data, reportType);
  }, [data, reportType]);

  // Limit preview to first 10 rows
  const previewData = preparedData.slice(0, 10);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            {language === 'ar' ? 'معاينة التقرير' : 'Report Preview'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Report Info */}
          <div className="p-3 bg-muted rounded-md flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {language === 'ar' ? 'نوع التقرير' : 'Report Type'}
              </p>
              <p className="font-medium">
                {language === 'ar' ? reportTypeLabels[reportType].ar : reportTypeLabels[reportType].en}
              </p>
            </div>
            <div className="text-right rtl:text-left">
              <p className="text-sm text-muted-foreground">
                {language === 'ar' ? 'عدد السجلات' : 'Total Records'}
              </p>
              <p className="font-medium">{data.length}</p>
            </div>
          </div>

          {/* Preview Table */}
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-primary/10 px-4 py-2 border-b">
              <p className="text-sm font-medium">
                {language === 'ar' 
                  ? `معاينة أول ${previewData.length} سجلات`
                  : `Preview of first ${previewData.length} records`}
              </p>
            </div>
            
            <ScrollArea className="h-[300px]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px]">
                  <thead className="bg-muted/50 sticky top-0">
                    <tr>
                      {activeColumns.map((col) => (
                        <th 
                          key={col.key} 
                          className="px-4 py-3 text-start text-sm font-medium text-muted-foreground"
                        >
                          {language === 'ar' ? col.label.ar : col.label.en}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, idx) => (
                      <tr 
                        key={idx} 
                        className={idx % 2 === 0 ? 'bg-background' : 'bg-muted/30'}
                      >
                        {activeColumns.map((col) => (
                          <td key={col.key} className="px-4 py-3 text-sm">
                            {row[col.key] ?? '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                    {previewData.length === 0 && (
                      <tr>
                        <td 
                          colSpan={activeColumns.length} 
                          className="px-4 py-8 text-center text-muted-foreground"
                        >
                          {language === 'ar' ? 'لا توجد بيانات' : 'No data available'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </ScrollArea>
          </div>

          {/* Email will include */}
          <div className="p-3 bg-primary/10 border border-primary/20 rounded-md">
            <p className="text-sm font-medium text-primary flex items-center gap-2">
              <Download className="w-4 h-4" />
              {language === 'ar' 
                ? 'سيتم إرفاق التقرير بصيغة PDF في البريد الإلكتروني'
                : 'PDF report will be attached to the email'}
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button onClick={onConfirm} disabled={loading}>
            <Send className="w-4 h-4 mx-1" />
            {loading 
              ? (language === 'ar' ? 'جاري الجدولة...' : 'Scheduling...')
              : (language === 'ar' ? 'تأكيد الجدولة' : 'Confirm Schedule')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
