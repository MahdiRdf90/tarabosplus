import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft, Download, Mail, Phone, MapPin, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useRef } from "react";

interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  summary: string;
  education: Array<{ degree: string; school: string; year: string }>;
  experience: Array<{ title: string; company: string; duration: string; description: string }>;
  skills: string[];
  languages: Array<{ language: string; level: string }>;
}

interface Resume {
  id: string;
  title: string;
  template: string;
  resume_data: ResumeData;
}

export default function PublicResume() {
  const { shareId } = useParams<{ shareId: string }>();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const resumeRef = useRef<HTMLDivElement>(null);
  
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  
  const isRTL = language === "ar";

  useEffect(() => {
    const fetchResume = async () => {
      if (!shareId) return;
      
      try {
        const { data, error } = await supabase
          .from('resumes')
          .select('id, title, template, resume_data')
          .eq('share_id', shareId)
          .eq('is_public', true)
          .maybeSingle();
        
        if (error) throw error;
        
        if (data) {
          setResume(data as unknown as Resume);
        }
      } catch (error) {
        console.error('Error fetching resume:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchResume();
  }, [shareId]);

  const exportToPDF = async () => {
    if (!resumeRef.current || !resume) return;

    setIsExporting(true);
    try {
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${resume.resume_data.fullName.replace(/\s+/g, "_")}_CV.pdf`);

      toast({ title: language === 'ar' ? 'تم تصدير السيرة الذاتية' : 'Resume exported' });
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const getTemplateStyles = () => {
    switch (resume?.template) {
      case "modern":
        return "bg-gradient-to-br from-violet-50 to-white border-violet-200";
      case "minimal":
        return "bg-white border-slate-200";
      case "creative":
        return "bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 border-pink-200";
      case "academic":
        return "bg-gradient-to-br from-amber-50 to-white border-amber-200";
      case "executive":
        return "bg-gradient-to-br from-slate-100 to-slate-50 border-slate-300";
      default:
        return "bg-gradient-to-br from-primary/5 to-white border-primary/20";
    }
  };

  const getAccentColor = () => {
    switch (resume?.template) {
      case "modern":
        return "text-violet-600 border-violet-600";
      case "minimal":
        return "text-slate-700 border-slate-700";
      case "creative":
        return "text-pink-600 border-pink-600";
      case "academic":
        return "text-amber-700 border-amber-700";
      case "executive":
        return "text-slate-800 border-slate-800";
      default:
        return "text-primary border-primary";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir={isRTL ? "rtl" : "ltr"}>
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" dir={isRTL ? "rtl" : "ltr"}>
        <h1 className="text-2xl font-bold text-muted-foreground">
          {language === 'ar' ? 'السيرة الذاتية غير موجودة' : 'Resume not found'}
        </h1>
        <p className="text-muted-foreground">
          {language === 'ar' ? 'قد يكون الرابط غير صالح أو تم إلغاء المشاركة' : 'The link may be invalid or sharing was disabled'}
        </p>
        <Button onClick={() => navigate('/')} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {language === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
        </Button>
      </div>
    );
  }

  const data = resume.resume_data;

  return (
    <div className="min-h-screen bg-muted/30 py-8 px-4" dir={isRTL ? "rtl" : "ltr"}>
      <div className="container mx-auto max-w-4xl">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            {language === 'ar' ? 'العودة' : 'Back'}
          </Button>
          <Button onClick={exportToPDF} disabled={isExporting}>
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? (language === 'ar' ? 'جاري التصدير...' : 'Exporting...') : (language === 'ar' ? 'تحميل PDF' : 'Download PDF')}
          </Button>
        </div>

        {/* Resume Display */}
        <div 
          ref={resumeRef}
          className={`border-2 rounded-lg p-8 shadow-lg ${getTemplateStyles()}`}
        >
          {/* Header */}
          <div className={`text-center pb-6 border-b-2 ${getAccentColor().split(" ")[1]}`}>
            <div className="flex items-center justify-center gap-2 mb-2">
              <User className={`w-6 h-6 ${getAccentColor().split(" ")[0]}`} />
              <h1 className={`text-3xl font-bold ${getAccentColor().split(" ")[0]}`}>
                {data.fullName || (language === "ar" ? "الاسم الكامل" : "Full Name")}
              </h1>
            </div>
            
            <div className="flex flex-wrap justify-center gap-4 mt-4 text-sm text-muted-foreground">
              {data.email && (
                <div className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  <span>{data.email}</span>
                </div>
              )}
              {data.phone && (
                <div className="flex items-center gap-1">
                  <Phone className="w-4 h-4" />
                  <span>{data.phone}</span>
                </div>
              )}
              {data.address && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{data.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          {data.summary && (
            <div className="mt-6">
              <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                {language === "ar" ? "نبذة عني" : "About Me"}
              </h2>
              <p className="text-muted-foreground leading-relaxed">{data.summary}</p>
            </div>
          )}

          {/* Education */}
          {data.education?.some((e) => e.degree || e.school) && (
            <div className="mt-6">
              <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                {language === "ar" ? "التعليم" : "Education"}
              </h2>
              <div className="space-y-3">
                {data.education.map(
                  (edu, index) =>
                    (edu.degree || edu.school) && (
                      <div key={index} className="border-l-2 border-primary/30 pl-4">
                        <h3 className="font-medium">{edu.degree}</h3>
                        <p className="text-sm text-muted-foreground">
                          {edu.school} {edu.year && `• ${edu.year}`}
                        </p>
                      </div>
                    )
                )}
              </div>
            </div>
          )}

          {/* Experience */}
          {data.experience?.some((e) => e.title || e.company) && (
            <div className="mt-6">
              <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                {language === "ar" ? "الخبرة" : "Experience"}
              </h2>
              <div className="space-y-4">
                {data.experience.map(
                  (exp, index) =>
                    (exp.title || exp.company) && (
                      <div key={index} className="border-l-2 border-primary/30 pl-4">
                        <h3 className="font-medium">{exp.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {exp.company} {exp.duration && `• ${exp.duration}`}
                        </p>
                        {exp.description && (
                          <p className="text-sm mt-1 text-muted-foreground">{exp.description}</p>
                        )}
                      </div>
                    )
                )}
              </div>
            </div>
          )}

          {/* Skills */}
          {data.skills?.length > 0 && (
            <div className="mt-6">
              <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                {language === "ar" ? "المهارات" : "Skills"}
              </h2>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="px-3 py-1">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {data.languages?.some((l) => l.language) && (
            <div className="mt-6">
              <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                {language === "ar" ? "اللغات" : "Languages"}
              </h2>
              <div className="flex flex-wrap gap-4">
                {data.languages.map(
                  (lang, index) =>
                    lang.language && (
                      <span key={index} className="text-sm">
                        <strong>{lang.language}</strong>
                        {lang.level && ` - ${lang.level}`}
                      </span>
                    )
                )}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-4 border-t text-center">
            <p className="text-xs text-muted-foreground">
              {language === 'ar' ? 'تم إنشاؤها بواسطة تربص بلس' : 'Created with Taraboss Plus'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
