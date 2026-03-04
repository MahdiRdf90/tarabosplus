import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Video, Phone, MessageSquare, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface PricingOption {
  id: string;
  session_type: string;
  duration_minutes: number;
  price: number;
}

interface Props {
  availableSessionTypes: string[];
  onSelect: (pricing: PricingOption | null) => void;
  selectedPricing: PricingOption | null;
}

const ConsultationPricingSelector = ({ availableSessionTypes, onSelect, selectedPricing }: Props) => {
  const { language } = useLanguage();
  const [pricingOptions, setPricingOptions] = useState<PricingOption[]>([]);
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedDuration, setSelectedDuration] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const content = {
    ar: {
      selectType: "اختر نوع الجلسة",
      selectDuration: "اختر مدة الجلسة",
      sessionTypes: {
        chat: "محادثة كتابية",
        voice: "مكالمة صوتية",
        video: "مكالمة فيديو"
      },
      durations: {
        20: "جلسة قصيرة",
        45: "جلسة متوسطة",
        90: "جلسة مطولة"
      },
      minutes: "دقيقة",
      currency: "د.ج",
      priceNote: "السعر يختلف حسب نوع الجلسة ومدتها"
    },
    en: {
      selectType: "Select Session Type",
      selectDuration: "Select Duration",
      sessionTypes: {
        chat: "Text Chat",
        voice: "Voice Call",
        video: "Video Call"
      },
      durations: {
        20: "Short Session",
        45: "Medium Session",
        90: "Extended Session"
      },
      minutes: "minutes",
      currency: "DZD",
      priceNote: "Price varies by session type and duration"
    }
  };

  const t = content[language];

  useEffect(() => {
    fetchPricing();
  }, []);

  useEffect(() => {
    if (selectedType && selectedDuration) {
      const selected = pricingOptions.find(
        p => p.session_type === selectedType && p.duration_minutes === selectedDuration
      );
      onSelect(selected || null);
    } else {
      onSelect(null);
    }
  }, [selectedType, selectedDuration, pricingOptions]);

  const fetchPricing = async () => {
    try {
      const { data, error } = await supabase
        .from("consultation_pricing")
        .select("*")
        .eq("is_active", true)
        .order("price");

      if (error) throw error;
      setPricingOptions(data || []);
    } catch (error) {
      console.error("Error fetching pricing:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSessionIcon = (type: string) => {
    switch (type) {
      case "video": return <Video className="h-5 w-5" />;
      case "voice": return <Phone className="h-5 w-5" />;
      default: return <MessageSquare className="h-5 w-5" />;
    }
  };

  const filteredTypes = availableSessionTypes.filter(type => 
    pricingOptions.some(p => p.session_type === type)
  );

  const availableDurations = pricingOptions
    .filter(p => p.session_type === selectedType)
    .map(p => p.duration_minutes)
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => a - b);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-20 bg-muted rounded-lg" />
        <div className="h-20 bg-muted rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Session Type Selection */}
      <div className="space-y-3">
        <Label className="text-base font-medium">{t.selectType}</Label>
        <RadioGroup 
          value={selectedType} 
          onValueChange={(value) => {
            setSelectedType(value);
            setSelectedDuration(0);
          }}
          className="grid grid-cols-1 gap-3"
        >
          {filteredTypes.map((type) => {
            const typePrice = pricingOptions.find(p => p.session_type === type);
            return (
              <div
                key={type}
                className={cn(
                  "flex items-center space-x-3 rtl:space-x-reverse p-4 rounded-lg border cursor-pointer transition-all",
                  selectedType === type 
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20" 
                    : "border-border hover:border-primary/50"
                )}
                onClick={() => {
                  setSelectedType(type);
                  setSelectedDuration(0);
                }}
              >
                <RadioGroupItem value={type} id={type} />
                <div className="flex items-center gap-3 flex-1">
                  <div className={cn(
                    "p-2 rounded-full",
                    type === "video" ? "bg-purple-100 text-purple-600 dark:bg-purple-900" :
                    type === "voice" ? "bg-blue-100 text-blue-600 dark:bg-blue-900" :
                    "bg-green-100 text-green-600 dark:bg-green-900"
                  )}>
                    {getSessionIcon(type)}
                  </div>
                  <div className="flex-1">
                    <span className="font-medium">
                      {t.sessionTypes[type as keyof typeof t.sessionTypes]}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {language === "ar" ? "من" : "from"} {typePrice?.price.toLocaleString()} {t.currency}
                  </span>
                </div>
              </div>
            );
          })}
        </RadioGroup>
      </div>

      {/* Duration Selection */}
      {selectedType && (
        <div className="space-y-3">
          <Label className="text-base font-medium">{t.selectDuration}</Label>
          <RadioGroup 
            value={selectedDuration.toString()} 
            onValueChange={(value) => setSelectedDuration(Number(value))}
            className="grid grid-cols-1 md:grid-cols-3 gap-3"
          >
            {availableDurations.map((duration) => {
              const pricing = pricingOptions.find(
                p => p.session_type === selectedType && p.duration_minutes === duration
              );
              return (
                <div
                  key={duration}
                  className={cn(
                    "flex flex-col items-center p-4 rounded-lg border cursor-pointer transition-all",
                    selectedDuration === duration 
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20" 
                      : "border-border hover:border-primary/50"
                  )}
                  onClick={() => setSelectedDuration(duration)}
                >
                  <RadioGroupItem value={duration.toString()} id={`duration-${duration}`} className="sr-only" />
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <Clock className="h-4 w-4" />
                    <span className="text-lg font-bold text-foreground">{duration}</span>
                    <span>{t.minutes}</span>
                  </div>
                  <span className="text-xs text-muted-foreground mb-2">
                    {t.durations[duration as keyof typeof t.durations]}
                  </span>
                  <span className="text-xl font-bold text-primary">
                    {pricing?.price.toLocaleString()} {t.currency}
                  </span>
                </div>
              );
            })}
          </RadioGroup>
        </div>
      )}

      {/* Selected Summary */}
      {selectedPricing && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getSessionIcon(selectedPricing.session_type)}
                <div>
                  <p className="font-medium">
                    {t.sessionTypes[selectedPricing.session_type as keyof typeof t.sessionTypes]}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedPricing.duration_minutes} {t.minutes}
                  </p>
                </div>
              </div>
              <div className="text-2xl font-bold text-primary">
                {selectedPricing.price.toLocaleString()} {t.currency}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground text-center">{t.priceNote}</p>
    </div>
  );
};

export default ConsultationPricingSelector;
