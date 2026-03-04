import { useLanguage } from "@/contexts/LanguageContext";
import { FileText, Users, AlertTriangle, Scale, Ban, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Terms = () => {
  const { language } = useLanguage();

  const content = {
    ar: {
      title: "شروط الاستخدام",
      subtitle: "يرجى قراءة هذه الشروط بعناية قبل استخدام المنصة",
      lastUpdated: "آخر تحديث: فبراير 2026",
      sections: [
        {
          icon: Users,
          title: "قبول الشروط",
          content: "باستخدامك لمنصة تربص بلس، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام المنصة."
        },
        {
          icon: FileText,
          title: "وصف الخدمة",
          content: "تربص بلس هي منصة تربط الطلاب والخريجين بفرص التدريب والتوظيف، وتوفر خدمات الإرشاد المهني والدورات التدريبية والاستشارات مع خبراء مهنيين."
        },
        {
          icon: Scale,
          title: "مسؤوليات المستخدم",
          content: "أنت مسؤول عن الحفاظ على سرية حسابك وكلمة المرور. يجب تقديم معلومات دقيقة وصحيحة عند التسجيل، والامتناع عن انتحال شخصية الآخرين."
        },
        {
          icon: Ban,
          title: "السلوك المحظور",
          content: "يُحظر استخدام المنصة لأي غرض غير قانوني، أو نشر محتوى مسيء أو ضار، أو محاولة الوصول غير المصرح به إلى أنظمة المنصة."
        },
        {
          icon: AlertTriangle,
          title: "إخلاء المسؤولية",
          content: "نسعى لتوفير معلومات دقيقة، لكننا لا نضمن دقة أو اكتمال المحتوى المقدم من المؤسسات الشريكة. القرارات المهنية تقع على عاتق المستخدم."
        },
        {
          icon: RefreshCw,
          title: "تعديل الشروط",
          content: "نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سيتم إخطارك بأي تغييرات جوهرية عبر البريد الإلكتروني أو إشعار على المنصة."
        }
      ]
    },
    en: {
      title: "Terms of Service",
      subtitle: "Please read these terms carefully before using the platform",
      lastUpdated: "Last updated: February 2026",
      sections: [
        {
          icon: Users,
          title: "Acceptance of Terms",
          content: "By using Taraboss Plus, you agree to be bound by these terms and conditions. If you do not agree to any of these terms, please do not use the platform."
        },
        {
          icon: FileText,
          title: "Service Description",
          content: "Taraboss Plus is a platform that connects students and graduates with internship and employment opportunities, providing career guidance services, training courses, and consultations with career experts."
        },
        {
          icon: Scale,
          title: "User Responsibilities",
          content: "You are responsible for maintaining the confidentiality of your account and password. You must provide accurate and truthful information when registering and refrain from impersonating others."
        },
        {
          icon: Ban,
          title: "Prohibited Conduct",
          content: "Using the platform for any illegal purpose, posting offensive or harmful content, or attempting unauthorized access to platform systems is prohibited."
        },
        {
          icon: AlertTriangle,
          title: "Disclaimer",
          content: "We strive to provide accurate information, but we do not guarantee the accuracy or completeness of content provided by partner organizations. Professional decisions are the user's responsibility."
        },
        {
          icon: RefreshCw,
          title: "Modification of Terms",
          content: "We reserve the right to modify these terms at any time. You will be notified of any material changes via email or platform notification."
        }
      ]
    }
  };

  const t = content[language];

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <FileText className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">{t.title}</h1>
          <p className="text-muted-foreground text-lg">{t.subtitle}</p>
          <p className="text-sm text-muted-foreground mt-2">{t.lastUpdated}</p>
        </div>

        <div className="space-y-6">
          {t.sections.map((section, index) => (
            <Card key={index} className="border-primary/20 shadow-elegant">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-3 text-xl">
                  <section.icon className="w-5 h-5 text-primary" />
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{section.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Terms;
