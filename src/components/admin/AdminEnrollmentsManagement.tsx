import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { 
  BookOpen, Search, CreditCard, CheckCircle, Clock, Award,
  Calendar, Download, RefreshCw, Eye, FileText
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { exportToExcel } from "@/utils/exportUtils";
import CourseCertificatePDF from "@/components/certificate/CourseCertificatePDF";

interface CourseEnrollment {
  id: string;
  user_id: string;
  course_id: string;
  course_title: string;
  amount: number;
  payment_status: string;
  payment_method: string | null;
  transaction_id: string | null;
  enrolled_at: string;
  completed_at: string | null;
}

interface AdminEnrollmentsManagementProps {
  enrollments: CourseEnrollment[];
  onRefresh: () => void;
}

export default function AdminEnrollmentsManagement({ 
  enrollments, 
  onRefresh 
}: AdminEnrollmentsManagementProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedEnrollment, setSelectedEnrollment] = useState<CourseEnrollment | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [updating, setUpdating] = useState(false);

  const filteredEnrollments = enrollments.filter(enrollment => {
    const matchesSearch = enrollment.course_title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || enrollment.payment_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = filteredEnrollments
    .filter(e => e.payment_status === 'completed')
    .reduce((sum, e) => sum + e.amount, 0);

  const pendingPayments = filteredEnrollments.filter(e => e.payment_status !== 'completed');
  const completedPayments = filteredEnrollments.filter(e => e.payment_status === 'completed');
  const completedCourses = filteredEnrollments.filter(e => e.completed_at !== null);

  const updatePaymentStatus = async (id: string, status: string) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('course_enrollments')
        .update({ payment_status: status })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: language === 'ar' ? 'تم التحديث' : 'Updated',
        description: language === 'ar' ? 'تم تحديث حالة الدفع' : 'Payment status updated',
      });
      onRefresh();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  const markAsCompleted = async (id: string) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('course_enrollments')
        .update({ completed_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: language === 'ar' ? 'تم الإكمال' : 'Completed',
        description: language === 'ar' ? 'تم تسجيل إكمال الدورة' : 'Course marked as completed',
      });
      onRefresh();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  const exportEnrollments = () => {
    const data = filteredEnrollments.map(e => ({
      [language === 'ar' ? 'الدورة' : 'Course']: e.course_title,
      [language === 'ar' ? 'المبلغ' : 'Amount']: `${e.amount} DZD`,
      [language === 'ar' ? 'حالة الدفع' : 'Payment Status']: e.payment_status,
      [language === 'ar' ? 'طريقة الدفع' : 'Payment Method']: e.payment_method || '-',
      [language === 'ar' ? 'رقم العملية' : 'Transaction ID']: e.transaction_id || '-',
      [language === 'ar' ? 'تاريخ التسجيل' : 'Enrolled At']: new Date(e.enrolled_at).toLocaleDateString(),
      [language === 'ar' ? 'تاريخ الإكمال' : 'Completed At']: e.completed_at ? new Date(e.completed_at).toLocaleDateString() : '-',
    }));
    exportToExcel(data, language === 'ar' ? 'التسجيلات' : 'enrollments', language === 'ar' ? 'التسجيلات' : 'Enrollments');
    toast({
      title: language === 'ar' ? 'تم التصدير' : 'Exported',
    });
  };

  const getStatusBadge = (status: string) => {
    if (status === 'completed') {
      return (
        <Badge className="bg-green-500 text-white flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          {language === 'ar' ? 'مدفوع' : 'Paid'}
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="flex items-center gap-1">
        <Clock className="w-3 h-3" />
        {language === 'ar' ? 'معلق' : 'Pending'}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{language === 'ar' ? 'إجمالي الإيرادات' : 'Total Revenue'}</p>
                <p className="text-2xl font-bold text-green-600">
                  {totalRevenue.toLocaleString()} {language === 'ar' ? 'دج' : 'DZD'}
                </p>
              </div>
              <CreditCard className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{language === 'ar' ? 'التسجيلات' : 'Enrollments'}</p>
                <p className="text-2xl font-bold">{enrollments.length}</p>
              </div>
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{language === 'ar' ? 'مدفوعات معلقة' : 'Pending Payments'}</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingPayments.length}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{language === 'ar' ? 'دورات مكتملة' : 'Completed Courses'}</p>
                <p className="text-2xl font-bold text-blue-600">{completedCourses.length}</p>
              </div>
              <Award className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              {language === 'ar' ? 'إدارة التسجيلات والمدفوعات' : 'Enrollments & Payments Management'}
              <Badge variant="secondary">{enrollments.length}</Badge>
            </CardTitle>
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={onRefresh}>
                <RefreshCw className="w-4 h-4 mx-1" />
                {language === 'ar' ? 'تحديث' : 'Refresh'}
              </Button>
              <Button variant="outline" size="sm" onClick={exportEnrollments}>
                <Download className="w-4 h-4 mx-1" />
                {language === 'ar' ? 'تصدير' : 'Export'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === 'ar' ? 'بحث عن دورة...' : 'Search courses...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === 'ar' ? 'الكل' : 'All'}</SelectItem>
                <SelectItem value="completed">{language === 'ar' ? 'مدفوع' : 'Paid'}</SelectItem>
                <SelectItem value="pending">{language === 'ar' ? 'معلق' : 'Pending'}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'ar' ? 'الدورة' : 'Course'}</TableHead>
                  <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                  <TableHead>{language === 'ar' ? 'حالة الدفع' : 'Payment'}</TableHead>
                  <TableHead>{language === 'ar' ? 'طريقة الدفع' : 'Method'}</TableHead>
                  <TableHead>{language === 'ar' ? 'تاريخ التسجيل' : 'Enrolled'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                  <TableHead>{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEnrollments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {language === 'ar' ? 'لا توجد تسجيلات' : 'No enrollments found'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEnrollments.map((enrollment) => (
                    <TableRow key={enrollment.id}>
                      <TableCell className="font-medium max-w-48 truncate">
                        {enrollment.course_title}
                      </TableCell>
                      <TableCell>
                        <span className="font-bold">
                          {enrollment.amount.toLocaleString()} {language === 'ar' ? 'دج' : 'DZD'}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(enrollment.payment_status)}</TableCell>
                      <TableCell>
                        {enrollment.payment_method || '-'}
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1 text-sm">
                          <Calendar className="w-3 h-3" />
                          {new Date(enrollment.enrolled_at).toLocaleDateString(
                            language === 'ar' ? 'ar-DZ' : 'en-US'
                          )}
                        </span>
                      </TableCell>
                      <TableCell>
                        {enrollment.completed_at ? (
                          <Badge className="bg-blue-500 text-white">
                            {language === 'ar' ? 'مكتمل' : 'Completed'}
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            {language === 'ar' ? 'قيد التقدم' : 'In Progress'}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                size="sm" 
                                variant="ghost"
                                onClick={() => setSelectedEnrollment(enrollment)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>
                                  {language === 'ar' ? 'تفاصيل التسجيل' : 'Enrollment Details'}
                                </DialogTitle>
                              </DialogHeader>
                              {selectedEnrollment && (
                                <div className="space-y-4">
                                  <div className="grid gap-3">
                                    <div className="p-3 bg-muted rounded-lg">
                                      <p className="text-sm text-muted-foreground">{language === 'ar' ? 'الدورة' : 'Course'}</p>
                                      <p className="font-medium">{selectedEnrollment.course_title}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                      <div className="p-3 bg-muted rounded-lg">
                                        <p className="text-sm text-muted-foreground">{language === 'ar' ? 'المبلغ' : 'Amount'}</p>
                                        <p className="font-bold text-green-600">
                                          {selectedEnrollment.amount.toLocaleString()} DZD
                                        </p>
                                      </div>
                                      <div className="p-3 bg-muted rounded-lg">
                                        <p className="text-sm text-muted-foreground">{language === 'ar' ? 'حالة الدفع' : 'Payment'}</p>
                                        {getStatusBadge(selectedEnrollment.payment_status)}
                                      </div>
                                    </div>
                                    {selectedEnrollment.transaction_id && (
                                      <div className="p-3 bg-muted rounded-lg">
                                        <p className="text-sm text-muted-foreground">{language === 'ar' ? 'رقم العملية' : 'Transaction ID'}</p>
                                        <p className="font-mono text-sm">{selectedEnrollment.transaction_id}</p>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex gap-2 flex-wrap">
                                    {selectedEnrollment.payment_status !== 'completed' && (
                                      <Button
                                        size="sm"
                                        onClick={() => updatePaymentStatus(selectedEnrollment.id, 'completed')}
                                        disabled={updating}
                                      >
                                        <CheckCircle className="w-4 h-4 mx-1" />
                                        {language === 'ar' ? 'تأكيد الدفع' : 'Confirm Payment'}
                                      </Button>
                                    )}
                                    {!selectedEnrollment.completed_at && selectedEnrollment.payment_status === 'completed' && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => markAsCompleted(selectedEnrollment.id)}
                                        disabled={updating}
                                      >
                                        <Award className="w-4 h-4 mx-1" />
                                        {language === 'ar' ? 'تسجيل إكمال الدورة' : 'Mark as Completed'}
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          {enrollment.completed_at && (
                            <Dialog open={showCertificate} onOpenChange={setShowCertificate}>
                              <DialogTrigger asChild>
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => setSelectedEnrollment(enrollment)}
                                >
                                  <Award className="h-4 w-4 text-blue-500" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-4xl">
                                <DialogHeader>
                                  <DialogTitle>
                                    {language === 'ar' ? 'شهادة الإتمام' : 'Completion Certificate'}
                                  </DialogTitle>
                                </DialogHeader>
                                {selectedEnrollment && (
                                  <CourseCertificatePDF
                                    data={{
                                      studentName: 'Student Name',
                                      courseTitle: selectedEnrollment.course_title,
                                      completionDate: selectedEnrollment.completed_at || new Date().toISOString(),
                                      certificateId: `CERT-${selectedEnrollment.id.substring(0, 8).toUpperCase()}`,
                                    }}
                                    onClose={() => setShowCertificate(false)}
                                  />
                                )}
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
