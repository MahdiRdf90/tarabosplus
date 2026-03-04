import { Button } from "@/components/ui/button";
import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "@/contexts/SoundContext";
import { useLanguage } from "@/contexts/LanguageContext";

export function SoundToggle() {
  const { enabled, toggleSound } = useSound();
  const { language } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleSound}
      enableSound={false}
      className="transition-all duration-300"
      title={language === 'ar' 
        ? (enabled ? 'إيقاف الأصوات' : 'تفعيل الأصوات')
        : (enabled ? 'Mute sounds' : 'Enable sounds')
      }
    >
      {enabled ? (
        <Volume2 className="h-5 w-5 transition-transform duration-300" />
      ) : (
        <VolumeX className="h-5 w-5 transition-transform duration-300 text-muted-foreground" />
      )}
    </Button>
  );
}
