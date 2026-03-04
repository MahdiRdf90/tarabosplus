import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Download, Award } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface CertificateData {
  studentName: string;
  courseTitle: string;
  completionDate: string;
  certificateId: string;
}

interface CourseCertificatePDFProps {
  data: CertificateData;
  onClose: () => void;
}

export default function CourseCertificatePDF({ data, onClose }: CourseCertificatePDFProps) {
  const { language } = useLanguage();
  const certificateRef = useRef<HTMLDivElement>(null);

  const downloadPDF = async () => {
    if (!certificateRef.current) return;

    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`certificate-${data.certificateId}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Certificate Preview */}
      <div 
        ref={certificateRef}
        className="bg-white p-8 rounded-lg border-8 border-double border-primary/30"
        style={{ 
          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
          minHeight: '400px'
        }}
      >
        {/* Header Border */}
        <div className="border-4 border-primary/20 p-6 rounded-lg">
          {/* Logo & Title */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Award className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-primary mb-2">
              {language === 'ar' ? 'شهادة إتمام الدورة' : 'Certificate of Completion'}
            </h1>
            <p className="text-muted-foreground">{language === 'ar' ? 'تربص بلس - منصة التدريب' : 'Taraboss Plus Training Platform'}</p>
          </div>

          {/* Certificate Body */}
          <div className="text-center space-y-4">
            <p className="text-lg text-muted-foreground">
              {language === 'ar' ? 'نشهد بأن' : 'This is to certify that'}
            </p>
            
            <h2 className="text-2xl font-bold text-foreground border-b-2 border-primary/30 inline-block pb-2 px-8">
              {data.studentName}
            </h2>
            
            <p className="text-lg text-muted-foreground">
              {language === 'ar' 
                ? 'قد أتم بنجاح دورة' 
                : 'has successfully completed the course'}
            </p>
            
            <h3 className="text-xl font-semibold text-primary">
              {data.courseTitle}
            </h3>
            
            <p className="text-muted-foreground">
              {language === 'ar' ? 'بتاريخ' : 'Completed on'}: {' '}
              {new Date(data.completionDate).toLocaleDateString(
                language === 'ar' ? 'ar-DZ' : 'en-US',
                { year: 'numeric', month: 'long', day: 'numeric' }
              )}
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-primary/20 flex justify-between items-end">
            <div className="text-center">
              <div className="w-32 border-t-2 border-foreground/50 pt-2">
                <p className="text-sm text-muted-foreground">
                  {language === 'ar' ? 'التوقيع' : 'Signature'}
                </p>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-xs text-muted-foreground">
                {language === 'ar' ? 'رقم الشهادة' : 'Certificate ID'}
              </p>
              <p className="font-mono text-sm">{data.certificateId}</p>
            </div>
            
            <div className="text-center">
              <div className="w-32 border-t-2 border-foreground/50 pt-2">
                <p className="text-sm text-muted-foreground">
                  {language === 'ar' ? 'الختم' : 'Seal'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 justify-center">
        <Button onClick={downloadPDF} className="gap-2">
          <Download className="w-4 h-4" />
          {language === 'ar' ? 'تحميل PDF' : 'Download PDF'}
        </Button>
        <Button variant="outline" onClick={onClose}>
          {language === 'ar' ? 'إغلاق' : 'Close'}
        </Button>
      </div>
    </div>
  );
}
