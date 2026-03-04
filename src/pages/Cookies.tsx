import { useLanguage } from "@/contexts/LanguageContext";
import { Cookie, Settings, BarChart3, Shield, ToggleRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Cookies = () => {
  const { language } = useLanguage();

  const content = {
    ar: {
      title: "سياسة ملفات تعريف الارتباط",
      subtitle: "كيف نستخدم ملفات تعريف الارتباط لتحسين تجربتك",
      lastUpdated: "آخر تحديث: فبراير 2026",
      sections: [
        {
          icon: Cookie,
          title: "ما هي ملفات تعريف الارتباط؟",
          content: "ملفات تعريف الارتباط هي ملفات نصية صغيرة يتم تخزينها على جهازك عند زيارة موقعنا. تساعدنا هذه الملفات في تذكر تفضيلاتك وتحسين تجربة استخدامك للمنصة."
        },
        {
          icon: Settings,
          title: "ملفات تعريف الارتباط الضرورية",
          content: "هذه الملفات ضرورية لعمل الموقع بشكل صحيح. تشمل تسجيل الدخول وحفظ تفضيلات اللغة والمظهر. لا يمكن تعطيل هذه الملفات."
        },
        {
          icon: BarChart3,
          title: "ملفات تعريف الارتباط التحليلية",
          content: "نستخدم هذه الملفات لفهم كيفية استخدام الزوار للمنصة، مما يساعدنا في تحسين الأداء والمحتوى. هذه البيانات مجهولة الهوية ولا تحدد هويتك شخصياً."
        },
        {
          icon: Shield,
          title: "حماية خصوصيتك",
          content: "نحن لا نبيع أو نشارك بياناتك مع أطراف ثالثة لأغراض إعلانية. ملفات تعريف الارتباط التي نستخدمها هي فقط لتحسين تجربتك على منصتنا."
        },
        {
          icon: ToggleRight,
          title: "إدارة تفضيلاتك",
          content: "يمكنك إدارة تفضيلات ملفات تعريف الارتباط من خلال إعدادات المتصفح الخاص بك. لاحظ أن تعطيل بعض الملفات قد يؤثر على وظائف المنصة."
        }
      ]
    },
    en: {
      title: "Cookie Policy",
      subtitle: "How we use cookies to improve your experience",
      lastUpdated: "Last updated: February 2026",
      sections: [
        {
          icon: Cookie,
          title: "What Are Cookies?",
          content: "Cookies are small text files stored on your device when you visit our website. These files help us remember your preferences and improve your platform experience."
        },
        {
          icon: Settings,
          title: "Essential Cookies",
          content: "These cookies are necessary for the website to function properly. They include login sessions, language preferences, and theme settings. These cookies cannot be disabled."
        },
        {
          icon: BarChart3,
          title: "Analytics Cookies",
          content: "We use these cookies to understand how visitors use the platform, helping us improve performance and content. This data is anonymized and does not personally identify you."
        },
        {
          icon: Shield,
          title: "Protecting Your Privacy",
          content: "We do not sell or share your data with third parties for advertising purposes. The cookies we use are solely to improve your experience on our platform."
        },
        {
          icon: ToggleRight,
          title: "Managing Your Preferences",
          content: "You can manage your cookie preferences through your browser settings. Note that disabling some cookies may affect platform functionality."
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
            <Cookie className="w-8 h-8 text-primary" />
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

export default Cookies;
