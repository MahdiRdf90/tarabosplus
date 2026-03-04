import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useLanguage, Language } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useSound } from "@/contexts/SoundContext";
import { useToast } from "@/hooks/use-toast";
import { Moon, Sun, Volume2, VolumeX, Globe } from "lucide-react";

export default function Settings() {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { enabled: soundEnabled, toggleSound } = useSound();
  const { toast } = useToast();
  const [consent, setConsent] = useState(false);

  useEffect(() => { 
    document.title = t('settings.title'); 
  }, [language, t]);

  const handleSave = () => {
    toast({
      title: language === 'ar' ? 'تم الحفظ' : 'Saved',
      description: language === 'ar' ? 'تم حفظ الإعدادات بنجاح' : 'Settings saved successfully'
    });
  };

  return (
    <section className="container mx-auto pt-10 pb-10 px-4">
      <h1 className="text-3xl font-extrabold mb-2">{t('settings.title')}</h1>
      <p className="text-muted-foreground mb-6">
        {language === 'ar' ? 'إدارة اللغة، المظهر، الأصوات، والخصوصية' : 'Manage language, appearance, sounds, and privacy'}
      </p>
      
      <div className="grid gap-4 md:grid-cols-2">
        {/* Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              {t('settings.language')}
            </CardTitle>
            <CardDescription>
              {language === 'ar' ? 'اختر لغة الواجهة' : 'Choose interface language'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(['ar', 'en'] as Language[]).map((lang) => (
              <div key={lang} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                <Label className="cursor-pointer">{lang === 'ar' ? 'العربية 🇩🇿' : 'English 🇬🇧'}</Label>
                <Switch checked={language === lang} onCheckedChange={() => setLanguage(lang)} />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Appearance Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              {language === 'ar' ? 'المظهر' : 'Appearance'}
            </CardTitle>
            <CardDescription>
              {language === 'ar' ? 'تبديل بين الوضع الفاتح والداكن' : 'Toggle between light and dark mode'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
              <Label className="cursor-pointer">
                {language === 'ar' 
                  ? (theme === 'dark' ? 'الوضع الداكن' : 'الوضع الفاتح')
                  : (theme === 'dark' ? 'Dark Mode' : 'Light Mode')
                }
              </Label>
              <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
            </div>
          </CardContent>
        </Card>

        {/* Sound Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              {language === 'ar' ? 'التأثيرات الصوتية' : 'Sound Effects'}
            </CardTitle>
            <CardDescription>
              {language === 'ar' ? 'تفعيل أو إيقاف الأصوات' : 'Enable or disable sound effects'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
              <Label className="cursor-pointer">
                {language === 'ar' 
                  ? (soundEnabled ? 'الأصوات مفعّلة' : 'الأصوات متوقفة')
                  : (soundEnabled ? 'Sounds Enabled' : 'Sounds Disabled')
                }
              </Label>
              <Switch checked={soundEnabled} onCheckedChange={toggleSound} />
            </div>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card>
          <CardHeader>
            <CardTitle>{t('settings.consent')}</CardTitle>
            <CardDescription>
              {language === 'ar' ? 'الموافقة على معالجة البيانات' : 'Data processing consent'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
              <Label htmlFor="consent" className="cursor-pointer">
                {language === 'ar' ? 'أوافق على معالجة بياناتي' : 'I agree to data processing'}
              </Label>
              <Switch id="consent" checked={consent} onCheckedChange={setConsent} />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-6">
        <Button onClick={handleSave}>{t('settings.save')}</Button>
      </div>
    </section>
  );
}
