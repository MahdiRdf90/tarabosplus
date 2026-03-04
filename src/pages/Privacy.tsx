import { useLanguage } from "@/contexts/LanguageContext";
import { Shield, Lock, Eye, Database, UserCheck, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Privacy = () => {
  const { language } = useLanguage();

  const content = {
    ar: {
      title: "سياسة الخصوصية",
      subtitle: "نحن ملتزمون بحماية خصوصيتك وبياناتك الشخصية",
      lastUpdated: "آخر تحديث: فبراير 2026",
      sections: [
        {
          icon: Database,
          title: "البيانات التي نجمعها",
          content: "نجمع المعلومات التي تقدمها لنا مباشرة عند إنشاء حساب، مثل الاسم والبريد الإلكتروني ورقم الهاتف والمدينة والمستوى التعليمي. كما نجمع بيانات الاستخدام تلقائياً لتحسين تجربتك."
        },
        {
          icon: Lock,
          title: "كيف نحمي بياناتك",
          content: "نستخدم تشفير SSL/TLS لجميع الاتصالات، ونخزن كلمات المرور بتشفير قوي. يتم تأمين السير الذاتية في حاويات تخزين خاصة ولا يمكن الوصول إليها إلا عبر روابط موقعة."
        },
        {
          icon: Eye,
          title: "من يمكنه رؤية بياناتك",
          content: "البريد الإلكتروني وأرقام الهواتف محجوبة عن العرض العام وتقتصر رؤيتها على صاحب الملف والمسؤولين والمؤسسات التي لديها متدربون نشطون فقط."
        },
        {
          icon: UserCheck,
          title: "حقوقك",
          content: "لديك الحق في الوصول إلى بياناتك وتصحيحها وحذفها في أي وقت. يمكنك أيضاً طلب نسخة من بياناتك أو تقييد معالجتها."
        },
        {
          icon: Mail,
          title: "التواصل معنا",
          content: "إذا كانت لديك أي أسئلة حول سياسة الخصوصية، يمكنك التواصل معنا عبر قسم الدعم في المنصة."
        }
      ]
    },
    en: {
      title: "Privacy Policy",
      subtitle: "We are committed to protecting your privacy and personal data",
      lastUpdated: "Last updated: February 2026",
      sections: [
        {
          icon: Database,
          title: "Data We Collect",
          content: "We collect information you provide directly when creating an account, such as name, email, phone number, city, and education level. We also automatically collect usage data to improve your experience."
        },
        {
          icon: Lock,
          title: "How We Protect Your Data",
          content: "We use SSL/TLS encryption for all communications and store passwords with strong encryption. CVs are secured in private storage containers and can only be accessed via signed URLs."
        },
        {
          icon: Eye,
          title: "Who Can See Your Data",
          content: "Email addresses and phone numbers are hidden from public view and are only visible to the profile owner, administrators, and organizations with active trainees."
        },
        {
          icon: UserCheck,
          title: "Your Rights",
          content: "You have the right to access, correct, and delete your data at any time. You can also request a copy of your data or restrict its processing."
        },
        {
          icon: Mail,
          title: "Contact Us",
          content: "If you have any questions about our privacy policy, you can contact us through the support section on the platform."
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
            <Shield className="w-8 h-8 text-primary" />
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

export default Privacy;
