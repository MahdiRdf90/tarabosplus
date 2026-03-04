import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Mail, Clock, Eye, Send, Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ExportColumn } from "./CustomExportModal";
import ReportPreviewModal from "./ReportPreviewModal";

interface ScheduleExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportType: 'users' | 'opportunities' | 'bookings' | 'enrollments';
  columns: ExportColumn[];
  onScheduleCreated?: () => void;
  previewData?: any[];
}

const weekDays = [
  { value: '0', ar: 'الأحد', en: 'Sunday' },
  { value: '1', ar: 'الإثنين', en: 'Monday' },
  { value: '2', ar: 'الثلاثاء', en: 'Tuesday' },
  { value: '3', ar: 'الأربعاء', en: 'Wednesday' },
  { value: '4', ar: 'الخميس', en: 'Thursday' },
  { value: '5', ar: 'الجمعة', en: 'Friday' },
  { value: '6', ar: 'السبت', en: 'Saturday' },
];

const monthDays = Array.from({ length: 28 }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
}));

export default function ScheduleExportModal({
  open,
  onOpenChange,
  reportType,
  columns,
  onScheduleCreated,
  previewData = [],
}: ScheduleExportModalProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [email, setEmail] = useState("");
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [sendTime, setSendTime] = useState("08:00");
  const [weekDay, setWeekDay] = useState("1"); // Monday default
  const [monthDay, setMonthDay] = useState("1"); // 1st of month default
  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    columns.map(c => c.key)
  );
  const [showPreview, setShowPreview] = useState(false);

  const handleColumnToggle = (key: string, checked: boolean) => {
    if (checked) {
      setSelectedColumns(prev => [...prev, key]);
    } else {
      setSelectedColumns(prev => prev.filter(k => k !== key));
    }
  };

  const validateInputs = () => {
    if (!email) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى إدخال البريد الإلكتروني' : 'Please enter an email address',
        variant: 'destructive'
      });
      return false;
    }

    if (selectedColumns.length === 0) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى اختيار عمود واحد على الأقل' : 'Please select at least one column',
        variant: 'destructive'
      });
      return false;
    }
    return true;
  };

  const handlePreview = () => {
    if (!validateInputs()) return;
    setShowPreview(true);
  };

  const handleSendTestReport = async () => {
    if (!validateInputs()) return;

    setSendingTest(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-test-report', {
        body: {
          email,
          reportType,
          columns: selectedColumns,
        }
      });

      if (error) throw error;

      toast({
        title: language === 'ar' ? 'تم الإرسال' : 'Sent',
        description: language === 'ar' 
          ? 'تم إرسال التقرير الاختباري بنجاح' 
          : 'Test report sent successfully',
      });
    } catch (error: any) {
      console.error('Error sending test report:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setSendingTest(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Parse the selected time
      const [hours, minutes] = sendTime.split(':').map(Number);

      // Calculate next send time based on frequency
      const nextSendAt = new Date();
      
      switch (frequency) {
        case 'daily':
          nextSendAt.setDate(nextSendAt.getDate() + 1);
          break;
        case 'weekly': {
          const targetDay = parseInt(weekDay);
          const currentDay = nextSendAt.getDay();
          let daysUntilTarget = targetDay - currentDay;
          if (daysUntilTarget <= 0) {
            daysUntilTarget += 7; // Next week
          }
          nextSendAt.setDate(nextSendAt.getDate() + daysUntilTarget);
          break;
        }
        case 'monthly': {
          const targetDayOfMonth = parseInt(monthDay);
          const currentDayOfMonth = nextSendAt.getDate();
          if (currentDayOfMonth >= targetDayOfMonth) {
            // Move to next month
            nextSendAt.setMonth(nextSendAt.getMonth() + 1);
          }
          nextSendAt.setDate(targetDayOfMonth);
          break;
        }
      }
      // Set the user-selected time
      nextSendAt.setHours(hours, minutes, 0, 0);

      const { error } = await supabase
        .from('scheduled_exports')
        .insert({
          user_id: user.id,
          report_type: reportType,
          email,
          frequency,
          columns: selectedColumns,
          next_send_at: nextSendAt.toISOString(),
        });

      if (error) throw error;

      toast({
        title: language === 'ar' ? 'تم الجدولة' : 'Scheduled',
        description: language === 'ar' 
          ? `تمت جدولة التقرير للإرسال الساعة ${sendTime}` 
          : `Report scheduled to be sent at ${sendTime}`,
      });

      setShowPreview(false);
      onOpenChange(false);
      onScheduleCreated?.();
    } catch (error: any) {
      console.error('Error scheduling export:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const reportTypeLabels: Record<string, { ar: string; en: string }> = {
    users: { ar: 'تقرير المستخدمين', en: 'Users Report' },
    opportunities: { ar: 'تقرير الفرص', en: 'Opportunities Report' },
    bookings: { ar: 'تقرير المتدربين', en: 'Trainees Report' },
    enrollments: { ar: 'تقرير التسجيلات', en: 'Enrollments Report' },
  };

  const frequencyLabels: Record<string, { ar: string; en: string }> = {
    daily: { ar: 'يومياً', en: 'Daily' },
    weekly: { ar: 'أسبوعياً', en: 'Weekly' },
    monthly: { ar: 'شهرياً', en: 'Monthly' },
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              {language === 'ar' ? 'جدولة تصدير التقرير' : 'Schedule Report Export'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Report Type */}
            <div className="p-3 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground">
                {language === 'ar' ? 'نوع التقرير' : 'Report Type'}
              </p>
              <p className="font-medium">
                {language === 'ar' ? reportTypeLabels[reportType].ar : reportTypeLabels[reportType].en}
              </p>
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
              </Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={language === 'ar' ? 'admin@example.com' : 'admin@example.com'}
              />
            </div>

            {/* Frequency and Time */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {language === 'ar' ? 'التكرار' : 'Frequency'}
                </Label>
                <Select value={frequency} onValueChange={(v) => setFrequency(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(frequencyLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {language === 'ar' ? label.ar : label.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {language === 'ar' ? 'وقت الإرسال' : 'Send Time'}
                </Label>
                <Input
                  type="time"
                  value={sendTime}
                  onChange={(e) => setSendTime(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            {/* Day Selection for Weekly */}
            {frequency === 'weekly' && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {language === 'ar' ? 'يوم الأسبوع' : 'Day of Week'}
                </Label>
                <Select value={weekDay} onValueChange={setWeekDay}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {weekDays.map((day) => (
                      <SelectItem key={day.value} value={day.value}>
                        {language === 'ar' ? day.ar : day.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Day Selection for Monthly */}
            {frequency === 'monthly' && (
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {language === 'ar' ? 'يوم الشهر' : 'Day of Month'}
                </Label>
                <Select value={monthDay} onValueChange={setMonthDay}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {monthDays.map((day) => (
                      <SelectItem key={day.value} value={day.value}>
                        {day.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Column Selection */}
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'الأعمدة المضمنة' : 'Included Columns'}</Label>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded-md">
                {columns.map((column) => (
                  <div key={column.key} className="flex items-center space-x-2 rtl:space-x-reverse">
                    <Checkbox
                      id={`schedule-${column.key}`}
                      checked={selectedColumns.includes(column.key)}
                      onCheckedChange={(checked) => handleColumnToggle(column.key, !!checked)}
                    />
                    <Label
                      htmlFor={`schedule-${column.key}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {language === 'ar' ? column.label.ar : column.label.en}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Send Test Report Button */}
            <Button 
              variant="secondary" 
              className="w-full"
              onClick={handleSendTestReport}
              disabled={sendingTest}
            >
              {sendingTest ? (
                <Loader2 className="w-4 h-4 mx-1 animate-spin" />
              ) : (
                <Send className="w-4 h-4 mx-1" />
              )}
              {sendingTest 
                ? (language === 'ar' ? 'جاري الإرسال...' : 'Sending...')
                : (language === 'ar' ? 'إرسال تقرير اختباري الآن' : 'Send Test Report Now')}
            </Button>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button onClick={handlePreview}>
              <Eye className="w-4 h-4 mx-1" />
              {language === 'ar' ? 'معاينة وجدولة' : 'Preview & Schedule'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      <ReportPreviewModal
        open={showPreview}
        onOpenChange={setShowPreview}
        reportType={reportType}
        columns={columns}
        selectedColumns={selectedColumns}
        data={previewData}
        onConfirm={handleSubmit}
        loading={loading}
      />
    </>
  );
}
