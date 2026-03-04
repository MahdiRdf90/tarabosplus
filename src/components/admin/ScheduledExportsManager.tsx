import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Trash2, Mail, Clock, RefreshCw } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ScheduledExport {
  id: string;
  report_type: string;
  email: string;
  frequency: string;
  is_active: boolean;
  last_sent_at: string | null;
  next_send_at: string;
  created_at: string;
}

export default function ScheduledExportsManager() {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [exports, setExports] = useState<ScheduledExport[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScheduledExports = async () => {
    try {
      const { data, error } = await supabase
        .from('scheduled_exports')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setExports(data || []);
    } catch (error: any) {
      console.error('Error fetching scheduled exports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScheduledExports();
  }, []);

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('scheduled_exports')
        .update({ is_active: !isActive })
        .eq('id', id);

      if (error) throw error;
      
      setExports(prev => prev.map(e => 
        e.id === id ? { ...e, is_active: !isActive } : e
      ));

      toast({
        title: language === 'ar' ? 'تم التحديث' : 'Updated',
        description: language === 'ar' 
          ? (isActive ? 'تم إيقاف الجدولة' : 'تم تفعيل الجدولة')
          : (isActive ? 'Schedule deactivated' : 'Schedule activated'),
      });
    } catch (error: any) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const deleteSchedule = async (id: string) => {
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('scheduled_exports')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setExports(prev => prev.filter(e => e.id !== id));

      toast({
        title: language === 'ar' ? 'تم الحذف' : 'Deleted',
        description: language === 'ar' ? 'تم حذف الجدولة بنجاح' : 'Schedule deleted successfully',
      });
    } catch (error: any) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const reportTypeLabels: Record<string, { ar: string; en: string }> = {
    users: { ar: 'المستخدمين', en: 'Users' },
    opportunities: { ar: 'الفرص', en: 'Opportunities' },
    bookings: { ar: 'المتدربين', en: 'Trainees' },
    enrollments: { ar: 'التسجيلات', en: 'Enrollments' },
  };

  const frequencyLabels: Record<string, { ar: string; en: string }> = {
    daily: { ar: 'يومي', en: 'Daily' },
    weekly: { ar: 'أسبوعي', en: 'Weekly' },
    monthly: { ar: 'شهري', en: 'Monthly' },
  };

  if (exports.length === 0 && !loading) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            {language === 'ar' ? 'التقارير المجدولة' : 'Scheduled Reports'}
            <Badge variant="secondary">{exports.length}</Badge>
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={fetchScheduledExports}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-4 text-muted-foreground">
            {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'التقرير' : 'Report'}</TableHead>
                  <TableHead>{language === 'ar' ? 'البريد' : 'Email'}</TableHead>
                  <TableHead>{language === 'ar' ? 'التكرار' : 'Frequency'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الإرسال القادم' : 'Next Send'}</TableHead>
                  <TableHead>{language === 'ar' ? 'مفعل' : 'Active'}</TableHead>
                  <TableHead>{language === 'ar' ? 'إجراءات' : 'Actions'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exports.map((exp) => (
                  <TableRow key={exp.id}>
                    <TableCell>
                      <Badge variant="outline">
                        {language === 'ar' 
                          ? reportTypeLabels[exp.report_type]?.ar 
                          : reportTypeLabels[exp.report_type]?.en}
                      </Badge>
                    </TableCell>
                    <TableCell className="flex items-center gap-1">
                      <Mail className="w-3 h-3 text-muted-foreground" />
                      {exp.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                        <Clock className="w-3 h-3" />
                        {language === 'ar' 
                          ? frequencyLabels[exp.frequency]?.ar 
                          : frequencyLabels[exp.frequency]?.en}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {new Date(exp.next_send_at).toLocaleString(
                        language === 'ar' ? 'ar-DZ' : 'en-US',
                        { dateStyle: 'short', timeStyle: 'short' }
                      )}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={exp.is_active}
                        onCheckedChange={() => toggleActive(exp.id, exp.is_active)}
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => deleteSchedule(exp.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
