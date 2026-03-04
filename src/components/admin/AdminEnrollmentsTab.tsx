import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreditCard, Calendar, CheckCircle, Clock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import ExportDropdown from "./ExportDropdown";
import { 
  exportEnrollmentsToPDF, 
  exportToExcel, 
  prepareEnrollmentsForExcel,
  enrollmentExportColumns 
} from "@/utils/exportUtils";

interface CourseEnrollment {
  id: string;
  user_id: string;
  course_id: string;
  course_title: string;
  amount: number;
  payment_status: string;
  enrolled_at: string;
  completed_at: string | null;
}

interface AdminEnrollmentsTabProps {
  enrollments: CourseEnrollment[];
}

export default function AdminEnrollmentsTab({ enrollments }: AdminEnrollmentsTabProps) {
  const { language } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredEnrollments = enrollments.filter(enrollment => {
    const matchesSearch = enrollment.course_title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || enrollment.payment_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    if (status === 'completed') {
      return (
        <Badge className="bg-green-500 text-white flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          {language === 'ar' ? 'مكتمل' : 'Completed'}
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

  const totalRevenue = filteredEnrollments
    .filter(e => e.payment_status === 'completed')
    .reduce((sum, e) => sum + e.amount, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              {language === 'ar' ? 'التسجيلات في الدورات' : 'Course Enrollments'}
              <Badge variant="secondary">{enrollments.length}</Badge>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
              <CreditCard className="w-4 h-4" />
              {language === 'ar' ? 'الإيرادات المحققة:' : 'Revenue:'}{' '}
              <span className="font-bold text-green-600">
                {totalRevenue.toLocaleString()} {language === 'ar' ? 'دج' : 'DZD'}
              </span>
            </p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto flex-wrap">
            <Input
              placeholder={language === 'ar' ? 'ابحث عن دورة...' : 'Search courses...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-48"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === 'ar' ? 'الكل' : 'All'}</SelectItem>
                <SelectItem value="completed">{language === 'ar' ? 'مكتمل' : 'Completed'}</SelectItem>
                <SelectItem value="pending">{language === 'ar' ? 'معلق' : 'Pending'}</SelectItem>
              </SelectContent>
            </Select>
            <ExportDropdown
              columns={enrollmentExportColumns}
              tabKey="enrollments"
              previewData={filteredEnrollments}
              onExportPDF={(cols) => exportEnrollmentsToPDF(filteredEnrollments, language, totalRevenue)}
              onExportExcel={(cols) => exportToExcel(
                prepareEnrollmentsForExcel(filteredEnrollments, language, cols),
                language === 'ar' ? 'تقرير-التسجيلات' : 'enrollments-report',
                language === 'ar' ? 'التسجيلات' : 'Enrollments'
              )}
              disabled={filteredEnrollments.length === 0}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'الدورة' : 'Course'}</TableHead>
                <TableHead>{language === 'ar' ? 'المبلغ' : 'Amount'}</TableHead>
                <TableHead>{language === 'ar' ? 'حالة الدفع' : 'Payment Status'}</TableHead>
                <TableHead>{language === 'ar' ? 'تاريخ التسجيل' : 'Enrolled Date'}</TableHead>
                <TableHead>{language === 'ar' ? 'تاريخ الإتمام' : 'Completed Date'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEnrollments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    {language === 'ar' ? 'لا توجد تسجيلات' : 'No enrollments found'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredEnrollments.map((enrollment) => (
                  <TableRow key={enrollment.id}>
                    <TableCell className="font-medium max-w-64 truncate">
                      {enrollment.course_title}
                    </TableCell>
                    <TableCell>
                      <span className="font-bold">
                        {enrollment.amount.toLocaleString()} {language === 'ar' ? 'دج' : 'DZD'}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(enrollment.payment_status)}</TableCell>
                    <TableCell className="text-sm">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {enrollment.enrolled_at
                          ? new Date(enrollment.enrolled_at).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')
                          : '-'}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">
                      {enrollment.completed_at
                        ? new Date(enrollment.completed_at).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
