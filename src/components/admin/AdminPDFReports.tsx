import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger 
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  FileText, Download, Users, Briefcase, BookOpen, TrendingUp, Loader2 
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useToast } from "@/hooks/use-toast";

interface ReportData {
  profiles: any[];
  opportunities: any[];
  bookings: any[];
  enrollments: any[];
  stats: {
    totalStudents: number;
    totalOrganizations: number;
    activeOpportunities: number;
    pendingBookings: number;
    completedBookings: number;
    totalRevenue: number;
  };
}

interface AdminPDFReportsProps {
  data: ReportData;
}

export default function AdminPDFReports({ data }: AdminPDFReportsProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [generating, setGenerating] = useState(false);
  const [selectedSections, setSelectedSections] = useState({
    summary: true,
    users: true,
    opportunities: true,
    bookings: true,
    enrollments: true,
    charts: true,
  });

  const sections = [
    { key: 'summary', label: { ar: 'ملخص الإحصائيات', en: 'Statistics Summary' }, icon: TrendingUp },
    { key: 'users', label: { ar: 'تقرير المستخدمين', en: 'Users Report' }, icon: Users },
    { key: 'opportunities', label: { ar: 'تقرير الفرص', en: 'Opportunities Report' }, icon: Briefcase },
    { key: 'bookings', label: { ar: 'تقرير الحجوزات', en: 'Bookings Report' }, icon: BookOpen },
    { key: 'enrollments', label: { ar: 'تقرير التسجيلات', en: 'Enrollments Report' }, icon: BookOpen },
    { key: 'charts', label: { ar: 'الرسوم البيانية', en: 'Charts & Graphs' }, icon: TrendingUp },
  ];

  const toggleSection = (key: string) => {
    setSelectedSections(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const generatePDF = async () => {
    setGenerating(true);
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      let yPos = 20;

      // Header
      doc.setFillColor(139, 92, 246);
      doc.rect(0, 0, pageWidth, 40, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.text(language === 'ar' ? 'تربص بلس' : 'Taraboss Plus', pageWidth / 2, 20, { align: 'center' });
      doc.setFontSize(12);
      doc.text(language === 'ar' ? 'Platform Analytics Report' : 'Platform Analytics Report', pageWidth / 2, 30, { align: 'center' });
      
      doc.setTextColor(0, 0, 0);
      yPos = 50;
      
      // Date
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 15, yPos);
      yPos += 15;

      // Summary Section
      if (selectedSections.summary) {
        doc.setFontSize(16);
        doc.setFillColor(245, 245, 245);
        doc.rect(15, yPos - 5, pageWidth - 30, 10, 'F');
        doc.text('Executive Summary', 20, yPos + 2);
        yPos += 15;

        doc.setFontSize(11);
        const summaryData = [
          ['Total Students', String(data.stats.totalStudents)],
          ['Total Companies', String(data.stats.totalOrganizations)],
          ['Active Opportunities', String(data.stats.activeOpportunities)],
          ['Pending Applications', String(data.stats.pendingBookings)],
          ['Completed Trainings', String(data.stats.completedBookings)],
          ['Total Revenue', `${data.stats.totalRevenue.toLocaleString()} DZD`],
        ];

        // Draw stats boxes
        let xPos = 20;
        summaryData.forEach((item, index) => {
          if (index % 3 === 0 && index !== 0) {
            yPos += 25;
            xPos = 20;
          }
          doc.setFillColor(249, 250, 251);
          doc.roundedRect(xPos, yPos, 55, 20, 3, 3, 'F');
          doc.setFontSize(9);
          doc.text(item[0], xPos + 5, yPos + 8);
          doc.setFontSize(14);
          doc.setTextColor(139, 92, 246);
          doc.text(item[1], xPos + 5, yPos + 16);
          doc.setTextColor(0, 0, 0);
          xPos += 60;
        });
        yPos += 35;
      }

      // Users Section
      if (selectedSections.users && data.profiles.length > 0) {
        if (yPos > pageHeight - 60) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(16);
        doc.setFillColor(245, 245, 245);
        doc.rect(15, yPos - 5, pageWidth - 30, 10, 'F');
        doc.text('Users Overview', 20, yPos + 2);
        yPos += 15;

        // Table header
        doc.setFontSize(9);
        doc.setFillColor(139, 92, 246);
        doc.rect(15, yPos - 4, pageWidth - 30, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text('Name', 20, yPos);
        doc.text('Email', 60, yPos);
        doc.text('Role', 120, yPos);
        doc.text('Points', 150, yPos);
        doc.text('Level', 175, yPos);
        doc.setTextColor(0, 0, 0);
        yPos += 8;

        data.profiles.slice(0, 15).forEach((profile, index) => {
          if (yPos > pageHeight - 20) {
            doc.addPage();
            yPos = 20;
          }
          const bgColor = index % 2 === 0 ? 250 : 255;
          doc.setFillColor(bgColor, bgColor, bgColor);
          doc.rect(15, yPos - 4, pageWidth - 30, 7, 'F');
          doc.text((profile.full_name || '-').substring(0, 20), 20, yPos);
          doc.text((profile.email || '-').substring(0, 28), 60, yPos);
          doc.text(profile.role === 'student' ? 'Student' : 'Company', 120, yPos);
          doc.text(String(profile.points || 0), 150, yPos);
          doc.text(String(profile.level || 1), 175, yPos);
          yPos += 7;
        });
        yPos += 10;
      }

      // Opportunities Section
      if (selectedSections.opportunities && data.opportunities.length > 0) {
        if (yPos > pageHeight - 60) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(16);
        doc.setFillColor(245, 245, 245);
        doc.rect(15, yPos - 5, pageWidth - 30, 10, 'F');
        doc.text('Opportunities', 20, yPos + 2);
        yPos += 15;

        doc.setFontSize(9);
        doc.setFillColor(16, 185, 129);
        doc.rect(15, yPos - 4, pageWidth - 30, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text('Title', 20, yPos);
        doc.text('Domain', 80, yPos);
        doc.text('City', 120, yPos);
        doc.text('Status', 160, yPos);
        doc.setTextColor(0, 0, 0);
        yPos += 8;

        data.opportunities.slice(0, 15).forEach((opp, index) => {
          if (yPos > pageHeight - 20) {
            doc.addPage();
            yPos = 20;
          }
          const bgColor = index % 2 === 0 ? 250 : 255;
          doc.setFillColor(bgColor, bgColor, bgColor);
          doc.rect(15, yPos - 4, pageWidth - 30, 7, 'F');
          doc.text((opp.title || '-').substring(0, 30), 20, yPos);
          doc.text((opp.domain || '-').substring(0, 18), 80, yPos);
          doc.text((opp.city || '-').substring(0, 15), 120, yPos);
          doc.text(opp.is_active ? 'Active' : 'Inactive', 160, yPos);
          yPos += 7;
        });
        yPos += 10;
      }

      // Bookings Section
      if (selectedSections.bookings && data.bookings.length > 0) {
        if (yPos > pageHeight - 60) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(16);
        doc.setFillColor(245, 245, 245);
        doc.rect(15, yPos - 5, pageWidth - 30, 10, 'F');
        doc.text('Applications/Bookings', 20, yPos + 2);
        yPos += 15;

        // Stats row
        doc.setFontSize(10);
        const bookingStats = [
          { label: 'Pending', value: data.bookings.filter(b => b.status === 'pending').length, color: [234, 179, 8] },
          { label: 'Confirmed', value: data.bookings.filter(b => b.status === 'confirmed').length, color: [59, 130, 246] },
          { label: 'Completed', value: data.bookings.filter(b => b.status === 'completed').length, color: [16, 185, 129] },
          { label: 'Cancelled', value: data.bookings.filter(b => b.status === 'cancelled').length, color: [239, 68, 68] },
        ];

        let statX = 20;
        bookingStats.forEach(stat => {
          doc.setFillColor(stat.color[0], stat.color[1], stat.color[2]);
          doc.circle(statX, yPos, 3, 'F');
          doc.text(`${stat.label}: ${stat.value}`, statX + 5, yPos + 1);
          statX += 45;
        });
        yPos += 15;

        doc.setFontSize(9);
        doc.setFillColor(59, 130, 246);
        doc.rect(15, yPos - 4, pageWidth - 30, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text('Trainee', 20, yPos);
        doc.text('Opportunity', 70, yPos);
        doc.text('Status', 140, yPos);
        doc.text('Date', 170, yPos);
        doc.setTextColor(0, 0, 0);
        yPos += 8;

        data.bookings.slice(0, 12).forEach((booking, index) => {
          if (yPos > pageHeight - 20) {
            doc.addPage();
            yPos = 20;
          }
          const bgColor = index % 2 === 0 ? 250 : 255;
          doc.setFillColor(bgColor, bgColor, bgColor);
          doc.rect(15, yPos - 4, pageWidth - 30, 7, 'F');
          doc.text((booking.profile?.full_name || '-').substring(0, 25), 20, yPos);
          doc.text((booking.opportunity?.title || '-').substring(0, 30), 70, yPos);
          doc.text(booking.status || 'pending', 140, yPos);
          doc.text(booking.created_at ? new Date(booking.created_at).toLocaleDateString() : '-', 170, yPos);
          yPos += 7;
        });
        yPos += 10;
      }

      // Enrollments Section
      if (selectedSections.enrollments && data.enrollments.length > 0) {
        if (yPos > pageHeight - 60) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(16);
        doc.setFillColor(245, 245, 245);
        doc.rect(15, yPos - 5, pageWidth - 30, 10, 'F');
        doc.text('Course Enrollments & Revenue', 20, yPos + 2);
        yPos += 15;

        // Revenue summary
        const completedEnrollments = data.enrollments.filter(e => e.payment_status === 'completed');
        const totalRevenue = completedEnrollments.reduce((sum, e) => sum + (e.amount || 0), 0);
        
        doc.setFillColor(16, 185, 129);
        doc.roundedRect(15, yPos, 80, 20, 3, 3, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.text('Total Revenue', 20, yPos + 8);
        doc.setFontSize(14);
        doc.text(`${totalRevenue.toLocaleString()} DZD`, 20, yPos + 16);
        
        doc.setFillColor(59, 130, 246);
        doc.roundedRect(100, yPos, 80, 20, 3, 3, 'F');
        doc.setFontSize(10);
        doc.text('Completed Payments', 105, yPos + 8);
        doc.setFontSize(14);
        doc.text(String(completedEnrollments.length), 105, yPos + 16);
        
        doc.setTextColor(0, 0, 0);
        yPos += 30;

        doc.setFontSize(9);
        doc.setFillColor(139, 92, 246);
        doc.rect(15, yPos - 4, pageWidth - 30, 8, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text('Course', 20, yPos);
        doc.text('Amount', 100, yPos);
        doc.text('Status', 135, yPos);
        doc.text('Date', 170, yPos);
        doc.setTextColor(0, 0, 0);
        yPos += 8;

        data.enrollments.slice(0, 12).forEach((enrollment, index) => {
          if (yPos > pageHeight - 20) {
            doc.addPage();
            yPos = 20;
          }
          const bgColor = index % 2 === 0 ? 250 : 255;
          doc.setFillColor(bgColor, bgColor, bgColor);
          doc.rect(15, yPos - 4, pageWidth - 30, 7, 'F');
          doc.text((enrollment.course_title || '-').substring(0, 40), 20, yPos);
          doc.text(`${(enrollment.amount || 0).toLocaleString()} DZD`, 100, yPos);
          doc.text(enrollment.payment_status === 'completed' ? 'Paid' : 'Pending', 135, yPos);
          doc.text(enrollment.enrolled_at ? new Date(enrollment.enrolled_at).toLocaleDateString() : '-', 170, yPos);
          yPos += 7;
        });
      }

      // Footer on last page
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text(`Generated by Taraboss Plus Platform - ${new Date().toLocaleString()}`, pageWidth / 2, pageHeight - 10, { align: 'center' });

      doc.save(`taraboss-report-${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast({
        title: language === 'ar' ? 'تم التصدير' : 'Exported',
        description: language === 'ar' ? 'تم تصدير التقرير بنجاح' : 'Report exported successfully',
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إنشاء التقرير' : 'Failed to generate report',
        variant: 'destructive',
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          {language === 'ar' ? 'تقارير PDF' : 'PDF Reports'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-full gap-2">
              <Download className="h-4 w-4" />
              {language === 'ar' ? 'إنشاء تقرير PDF شامل' : 'Generate Comprehensive PDF Report'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {language === 'ar' ? 'اختر محتويات التقرير' : 'Select Report Contents'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {sections.map(section => (
                <div key={section.key} className="flex items-center space-x-3 space-x-reverse">
                  <Checkbox
                    id={section.key}
                    checked={selectedSections[section.key as keyof typeof selectedSections]}
                    onCheckedChange={() => toggleSection(section.key)}
                  />
                  <Label htmlFor={section.key} className="flex items-center gap-2 cursor-pointer">
                    <section.icon className="h-4 w-4 text-muted-foreground" />
                    {language === 'ar' ? section.label.ar : section.label.en}
                  </Label>
                </div>
              ))}
            </div>
            <Button onClick={generatePDF} disabled={generating} className="w-full gap-2">
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {language === 'ar' ? 'جاري الإنشاء...' : 'Generating...'}
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  {language === 'ar' ? 'تحميل التقرير' : 'Download Report'}
                </>
              )}
            </Button>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
