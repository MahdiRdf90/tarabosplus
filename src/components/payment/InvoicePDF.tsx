import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Download, Printer, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import tarabossLogo from "@/assets/taraboss-logo.png";

interface InvoiceData {
  transactionId: string;
  courseTitle: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  studentName: string;
  studentEmail: string;
}

interface InvoicePDFProps {
  data: InvoiceData;
  onClose?: () => void;
}

export default function InvoicePDF({ data, onClose }: InvoicePDFProps) {
  const { language } = useLanguage();
  const invoiceRef = useRef<HTMLDivElement>(null);

  const paymentMethodLabels: Record<string, { ar: string; en: string }> = {
    card: { ar: 'بطاقة بنكية', en: 'Bank Card' },
    ccp: { ar: 'حساب بريدي CCP', en: 'CCP Account' },
    edahabia: { ar: 'الذهبية', en: 'Edahabia' },
    points: { ar: 'نقاط', en: 'Points' }
  };

  const downloadPDF = async () => {
    if (!invoiceRef.current) return;

    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`invoice-${data.transactionId}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Invoice Preview */}
      <div 
        ref={invoiceRef} 
        className="bg-white p-6 rounded-lg border print:border-0"
        style={{ direction: language === 'ar' ? 'rtl' : 'ltr' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <img src={tarabossLogo} alt={language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'} className="w-12 h-12 rounded-full" />
            <div>
              <h1 className="text-xl font-bold text-primary">{language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'}</h1>
              <p className="text-sm text-muted-foreground">
                {language === 'ar' ? 'منصة التربصات والتدريب' : 'Internship & Training Platform'}
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-green-100 text-green-700">
            <CheckCircle2 className="w-4 h-4 mx-1" />
            {language === 'ar' ? 'مدفوعة' : 'Paid'}
          </Badge>
        </div>

        <Separator className="my-4" />

        {/* Invoice Title */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold">
            {language === 'ar' ? 'فاتورة دفع' : 'Payment Invoice'}
          </h2>
          <p className="text-sm text-muted-foreground">
            #{data.transactionId}
          </p>
        </div>

        {/* Invoice Details */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {language === 'ar' ? 'تفاصيل الفاتورة' : 'Invoice Details'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {language === 'ar' ? 'رقم المعاملة:' : 'Transaction ID:'}
              </span>
              <span className="font-mono text-sm">{data.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {language === 'ar' ? 'التاريخ:' : 'Date:'}
              </span>
              <span>{new Date(data.paymentDate).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {language === 'ar' ? 'طريقة الدفع:' : 'Payment Method:'}
              </span>
              <span>
                {paymentMethodLabels[data.paymentMethod]?.[language === 'ar' ? 'ar' : 'en'] || data.paymentMethod}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Student Info */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {language === 'ar' ? 'معلومات المتدرب' : 'Student Information'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {language === 'ar' ? 'الاسم:' : 'Name:'}
              </span>
              <span>{data.studentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {language === 'ar' ? 'البريد الإلكتروني:' : 'Email:'}
              </span>
              <span>{data.studentEmail}</span>
            </div>
          </CardContent>
        </Card>

        {/* Course Details */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {language === 'ar' ? 'تفاصيل الدورة' : 'Course Details'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <span>{data.courseTitle}</span>
              <Badge variant="outline">{data.amount} {language === 'ar' ? 'دج' : 'DZD'}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Total */}
        <div className="bg-primary/5 p-4 rounded-lg">
          <div className="flex justify-between items-center text-lg font-bold">
            <span>{language === 'ar' ? 'المبلغ الإجمالي:' : 'Total Amount:'}</span>
            <span className="text-primary">{data.amount} {language === 'ar' ? 'دج' : 'DZD'}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>{language === 'ar' ? 'شكراً لثقتكم في منصة تربص بلس' : 'Thank you for trusting Taraboss Plus Platform'}</p>
          <p className="mt-1">www.taraboss.dz | contact@taraboss.dz</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 print:hidden">
        <Button onClick={downloadPDF} className="flex-1">
          <Download className="w-4 h-4 mx-1" />
          {language === 'ar' ? 'تحميل PDF' : 'Download PDF'}
        </Button>
        <Button variant="outline" onClick={handlePrint} className="flex-1">
          <Printer className="w-4 h-4 mx-1" />
          {language === 'ar' ? 'طباعة' : 'Print'}
        </Button>
        {onClose && (
          <Button variant="secondary" onClick={onClose}>
            {language === 'ar' ? 'إغلاق' : 'Close'}
          </Button>
        )}
      </div>
    </div>
  );
}
