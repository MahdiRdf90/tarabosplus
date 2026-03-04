import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { MessageCircle, HelpCircle, AlertTriangle, Lightbulb, Briefcase, Compass, GraduationCap, Users, Info, Shield, FileText, Cookie } from "lucide-react";
import tarabossLogo from "@/assets/taraboss-logo.png";

export default function Footer() {
  const { t, language } = useLanguage();

  const openSupportChat = (type: string) => {
    const trackingNum = `${type.toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const message = language === 'ar' 
      ? `تم فتح نافذة ${type}\nرقم التتبع: ${trackingNum}\nسنرد عليك خلال 24 ساعة.`
      : `${type} window opened\nTracking number: ${trackingNum}\nWe'll respond within 24 hours.`;
    alert(message);
  };

  const supportButtons = [
    { key: 'contact', icon: MessageCircle, label: { ar: 'راسلنا الآن', en: 'Contact us' } },
    { key: 'suggestions', icon: Lightbulb, label: { ar: 'اقتراحات', en: 'Suggestions' } },
    { key: 'inquiries', icon: HelpCircle, label: { ar: 'استفسارات', en: 'Inquiries' } },
    { key: 'complaints', icon: AlertTriangle, label: { ar: 'شكاوى', en: 'Complaints' } },
  ];

  return (
    <footer className="border-t mt-16">
      {/* Support buttons */}
      <div className="bg-muted/50 py-6">
        <div className="container mx-auto px-4">
          <h3 className="font-semibold text-center mb-4">
            💬 {language === 'ar' ? 'هل تحتاج مساعدة؟' : 'Need help?'}
          </h3>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {supportButtons.map((btn) => (
              <Button key={btn.key} variant="outline" size="sm" onClick={() => openSupportChat(btn.label[language])} className="text-xs sm:text-sm">
                <btn.icon className="w-3 h-3 sm:w-4 sm:h-4 mx-1" />
                {btn.label[language]}
              </Button>
            ))}
          </div>
          <p className="text-center text-xs text-muted-foreground mt-3">
            {language === 'ar' 
              ? 'نرد على جميع الرسائل خلال 24 ساعة • متاح 7 أيام في الأسبوع'
              : 'We respond to all messages within 24 hours • Available 7 days a week'}
          </p>
        </div>
      </div>

      <div className="container mx-auto py-10 px-4 grid gap-6 md:grid-cols-3">
        <div>
          <img 
            src={tarabossLogo} 
            alt={language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'} 
            className="h-10 w-auto mb-3"
          />
          <p className="text-sm text-muted-foreground">
            {language === 'ar' 
              ? 'نبدأ بك من حيث ينتهي الآخرون، ونقدم لك الفرص التي تصنع الفارق'
              : 'We start where others end, and offer you opportunities that make a difference'}
          </p>
        </div>
        <div>
          <h3 className="font-semibold mb-2">
            {language === 'ar' ? 'روابط' : 'Links'}
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a href="/opportunities" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Briefcase className="w-4 h-4" />
                {t('nav.opportunities')}
              </a>
            </li>
            <li>
              <a href="/guidance" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Compass className="w-4 h-4" />
                {t('nav.guidance')}
              </a>
            </li>
            <li>
              <a href="/courses" className="flex items-center gap-2 hover:text-primary transition-colors">
                <GraduationCap className="w-4 h-4" />
                {t('nav.courses')}
              </a>
            </li>
            <li>
              <a href="/consultations" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Users className="w-4 h-4" />
                {language === 'ar' ? 'الاستشارات المهنية' : 'Career Consultations'}
              </a>
            </li>
            <li>
              <a href="/about" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Info className="w-4 h-4" />
                {language === 'ar' ? 'من نحن' : 'About Us'}
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold mb-2">
            {language === 'ar' ? 'القانون والسياسات' : 'Legal'}
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a href="/privacy" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Shield className="w-4 h-4" />
                {t('footer.privacy')}
              </a>
            </li>
            <li>
              <a href="/terms" className="flex items-center gap-2 hover:text-primary transition-colors">
                <FileText className="w-4 h-4" />
                {t('footer.terms')}
              </a>
            </li>
            <li>
              <a href="/cookies" className="flex items-center gap-2 hover:text-primary transition-colors">
                <Cookie className="w-4 h-4" />
                {t('settings.consent')}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'}. {t('footer.rights')}
      </div>
    </footer>
  );
}
