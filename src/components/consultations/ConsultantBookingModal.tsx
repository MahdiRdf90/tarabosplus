import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Star, CreditCard, Wallet, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import ConsultationPricingSelector from "./ConsultationPricingSelector";

interface Consultant {
  id: string;
  full_name: string;
  full_name_ar: string | null;
  specialization: string;
  specialization_ar: string | null;
  years_of_experience: number;
  session_duration_minutes: number;
  session_price: number;
  rating: number;
  avatar_url: string | null;
  session_types: string[];
}

interface PricingOption {
  id: string;
  session_type: string;
  duration_minutes: number;
  price: number;
}

interface Props {
  consultant: Consultant;
  isOpen: boolean;
  onClose: () => void;
}

const ConsultantBookingModal = ({ consultant, isOpen, onClose }: Props) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedPricing, setSelectedPricing] = useState<PricingOption | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const content = {
    ar: {
      title: "حجز استشارة",
      step1: "اختر نوع الجلسة ومدتها",
      step2: "اختر التاريخ والوقت",
      step3: "الدفع",
      selectDate: "اختر التاريخ",
      selectTime: "اختر الوقت",
      availableTimes: "الأوقات المتاحة",
      paymentMethod: "طريقة الدفع",
      paymentMethods: {
        card: "بطاقة بنكية",
        ccp: "CCP",
        edahabia: "بطاقة الذهبية",
      },
      total: "المبلغ الإجمالي",
      currency: "د.ج",
      next: "التالي",
      back: "رجوع",
      confirm: "تأكيد الحجز",
      processing: "جاري المعالجة...",
      success: "تم الحجز بنجاح! ستتلقى رسالة تأكيد قريباً",
      error: "حدث خطأ أثناء الحجز",
      yearsExp: "سنة خبرة",
      duration: "مدة الجلسة",
      minutes: "دقيقة",
      sessionType: "نوع الجلسة",
      sessionTypes: {
        chat: "محادثة كتابية",
        voice: "مكالمة صوتية",
        video: "مكالمة فيديو"
      },
      bookingSummary: "ملخص الحجز"
    },
    en: {
      title: "Book Consultation",
      step1: "Choose Session Type & Duration",
      step2: "Choose Date & Time",
      step3: "Payment",
      selectDate: "Select Date",
      selectTime: "Select Time",
      availableTimes: "Available Times",
      paymentMethod: "Payment Method",
      paymentMethods: {
        card: "Bank Card",
        ccp: "CCP",
        edahabia: "Edahabia Card",
      },
      total: "Total Amount",
      currency: "DZD",
      next: "Next",
      back: "Back",
      confirm: "Confirm Booking",
      processing: "Processing...",
      success: "Booking successful! You will receive a confirmation soon",
      error: "Error during booking",
      yearsExp: "years experience",
      duration: "Session duration",
      minutes: "minutes",
      sessionType: "Session Type",
      sessionTypes: {
        chat: "Text Chat",
        voice: "Voice Call",
        video: "Video Call"
      },
      bookingSummary: "Booking Summary"
    },
  };

  const t = content[language];

  const timeSlots = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  ];

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case "card":
        return <CreditCard className="h-5 w-5" />;
      default:
        return <Wallet className="h-5 w-5" />;
    }
  };

  const handleConfirm = async () => {
    if (!user || !selectedDate || !selectedTime || !paymentMethod || !selectedPricing) {
      toast.error(language === "ar" ? "يرجى ملء جميع الحقول" : "Please fill all fields");
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.from("paid_consultations").insert({
        user_id: user.id,
        consultant_id: consultant.id,
        scheduled_date: format(selectedDate, "yyyy-MM-dd"),
        scheduled_time: selectedTime,
        session_type: selectedPricing.session_type,
        duration_minutes: selectedPricing.duration_minutes,
        amount: selectedPricing.price,
        payment_method: paymentMethod,
        payment_status: "completed",
        status: "confirmed",
      });

      if (error) throw error;

      toast.success(t.success);
      onClose();
      // Reset state
      setStep(1);
      setSelectedPricing(null);
      setSelectedDate(undefined);
      setSelectedTime("");
      setPaymentMethod("");
    } catch (error) {
      console.error("Error booking consultation:", error);
      toast.error(t.error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setSelectedPricing(null);
    setSelectedDate(undefined);
    setSelectedTime("");
    setPaymentMethod("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t.title}</DialogTitle>
          <DialogDescription>
            <div className="flex items-center gap-3 mt-2">
              <Avatar className="h-12 w-12">
                <AvatarImage src={consultant.avatar_url || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary">
                  {(language === "ar" ? consultant.full_name_ar : consultant.full_name)?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">
                  {language === "ar" ? consultant.full_name_ar || consultant.full_name : consultant.full_name}
                </p>
                <p className="text-sm text-primary">
                  {language === "ar" ? consultant.specialization_ar || consultant.specialization : consultant.specialization}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs">{consultant.rating}</span>
                  <span className="text-xs text-muted-foreground">
                    • {consultant.years_of_experience} {t.yearsExp}
                  </span>
                </div>
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 my-4">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {step > s ? <CheckCircle className="h-4 w-4" /> : s}
            </div>
          ))}
        </div>

        {/* Step 1: Session Type & Duration */}
        {step === 1 && (
          <div className="space-y-4">
            <Label className="text-base font-semibold">{t.step1}</Label>
            <ConsultationPricingSelector
              availableSessionTypes={consultant.session_types || ["chat", "voice", "video"]}
              selectedPricing={selectedPricing}
              onSelect={setSelectedPricing}
            />
          </div>
        )}

        {/* Step 2: Date & Time */}
        {step === 2 && (
          <div className="space-y-4">
            <Label className="text-base font-semibold">{t.selectDate}</Label>
            <div className="flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                locale={language === "ar" ? ar : enUS}
                disabled={(date) => date < new Date() || date.getDay() === 5}
                className="rounded-md border"
              />
            </div>

            {selectedDate && (
              <div className="space-y-2">
                <Label>{t.availableTimes}</Label>
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map((time) => (
                    <Button
                      key={time}
                      variant={selectedTime === time ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Payment */}
        {step === 3 && selectedPricing && (
          <div className="space-y-4">
            {/* Booking Summary */}
            <div className="p-4 rounded-lg bg-muted/50 space-y-2">
              <p className="font-semibold text-sm">{t.bookingSummary}</p>
              <div className="flex justify-between items-center text-sm">
                <span>{t.sessionType}</span>
                <span className="font-medium">
                  {t.sessionTypes[selectedPricing.session_type as keyof typeof t.sessionTypes]}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>{t.duration}</span>
                <span className="font-medium">{selectedPricing.duration_minutes} {t.minutes}</span>
              </div>
              {selectedDate && (
                <div className="flex justify-between items-center text-sm">
                  <span>{t.selectDate}</span>
                  <span className="font-medium">
                    {format(selectedDate, "PPP", { locale: language === "ar" ? ar : enUS })}
                  </span>
                </div>
              )}
              {selectedTime && (
                <div className="flex justify-between items-center text-sm">
                  <span>{t.selectTime}</span>
                  <span className="font-medium">{selectedTime}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t mt-2">
                <span className="font-semibold">{t.total}</span>
                <span className="text-xl font-bold text-primary">
                  {selectedPricing.price.toLocaleString()} {t.currency}
                </span>
              </div>
            </div>

            <Label>{t.paymentMethod}</Label>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              {Object.entries(t.paymentMethods).map(([key, label]) => (
                <div
                  key={key}
                  className={`flex items-center space-x-3 rtl:space-x-reverse p-4 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === key ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => setPaymentMethod(key)}
                >
                  <RadioGroupItem value={key} id={key} />
                  <div className="flex items-center gap-3 flex-1">
                    {getPaymentIcon(key)}
                    <span>{label}</span>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-6">
          {step > 1 && (
            <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
              {t.back}
            </Button>
          )}
          {step < 3 ? (
            <Button
              onClick={() => setStep(step + 1)}
              disabled={(step === 1 && !selectedPricing) || (step === 2 && (!selectedDate || !selectedTime))}
              className="flex-1"
            >
              {t.next}
            </Button>
          ) : (
            <Button
              onClick={handleConfirm}
              disabled={isLoading || !paymentMethod}
              className="flex-1"
            >
              {isLoading ? t.processing : t.confirm}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConsultantBookingModal;
