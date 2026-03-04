import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle, Calendar, CreditCard, Sparkles, User, Mail, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface BookingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  opportunity: {
    id: string;
    title: string;
    price: number;
    available_spots: number;
  };
  language?: "ar" | "en";
}

export default function BookingModal({ open, onOpenChange, opportunity, language = "ar" }: BookingModalProps) {
  const [notes, setNotes] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  // Pre-filled data from profile
  const [formData, setFormData] = useState({
    fullName: profile?.full_name || "",
    email: profile?.email || user?.email || "",
    phone: profile?.phone || "",
  });

  const t = {
    ar: {
      loginRequired: "يجب تسجيل الدخول أولاً",
      loginDescription: "قم بتسجيل الدخول للمتابعة مع الحجز",
      acceptTermsRequired: "يرجى الموافقة على الشروط",
      acceptTermsDescription: "يجب الموافقة على شروط الخدمة للمتابعة",
      alreadyBooked: "تم الحجز مسبقاً",
      alreadyBookedDescription: "لقد قمت بحجز هذه الفرصة من قبل",
      successTitle: "🎉 تم الحجز بنجاح!",
      successDescription: "تم حجز مقعدك. ستحصل على 10 نقاط!",
      errorTitle: "حدث خطأ",
      bookingTitle: "حجز:",
      completeBooking: "أكمل بيانات الحجز للمتابعة",
      price: "السعر:",
      remainingSpots: "المقاعد المتبقية:",
      pointsEarned: "النقاط المكتسبة:",
      fullName: "الاسم الكامل",
      email: "البريد الإلكتروني",
      phone: "رقم الهاتف",
      additionalNotes: "ملاحظات إضافية (اختياري)",
      notesPlaceholder: "أي معلومات إضافية تود مشاركتها...",
      termsText: "أوافق على شروط الخدمة وسياسة الإلغاء. أفهم أن الحجز يتطلب الدفع خلال 48 ساعة.",
      cancel: "إلغاء",
      confirmBooking: "تأكيد الحجز",
      booking: "جاري الحجز...",
      successMessage: "تم الحجز بنجاح! 🎉",
      bookedIn: "تم تأكيد حجزك في",
      pointsAdded: "تمت إضافة النقاط إلى رصيدك!",
      goToDashboard: "انتقل إلى لوحة التحكم",
      close: "إغلاق",
      dzd: "دج",
      points: "+ 10 نقاط",
    },
    en: {
      loginRequired: "Login required",
      loginDescription: "Please login to continue with booking",
      acceptTermsRequired: "Please accept the terms",
      acceptTermsDescription: "You must accept the terms of service to continue",
      alreadyBooked: "Already booked",
      alreadyBookedDescription: "You have already booked this opportunity",
      successTitle: "🎉 Booking successful!",
      successDescription: "Your spot has been booked. You will earn 10 points!",
      errorTitle: "An error occurred",
      bookingTitle: "Booking:",
      completeBooking: "Complete your booking details to continue",
      price: "Price:",
      remainingSpots: "Remaining spots:",
      pointsEarned: "Points earned:",
      fullName: "Full Name",
      email: "Email",
      phone: "Phone Number",
      additionalNotes: "Additional Notes (optional)",
      notesPlaceholder: "Any additional information you would like to share...",
      termsText: "I agree to the terms of service and cancellation policy. I understand that booking requires payment within 48 hours.",
      cancel: "Cancel",
      confirmBooking: "Confirm Booking",
      booking: "Booking...",
      successMessage: "Booking successful! 🎉",
      bookedIn: "Your booking has been confirmed for",
      pointsAdded: "Points have been added to your balance!",
      goToDashboard: "Go to Dashboard",
      close: "Close",
      dzd: "DZD",
      points: "+ 10 points",
    }
  };

  const text = t[language];

  const handleBook = async () => {
    if (!user || !profile) {
      toast({
        title: text.loginRequired,
        description: text.loginDescription,
        variant: "destructive"
      });
      navigate('/auth');
      return;
    }

    if (!acceptTerms) {
      toast({
        title: text.acceptTermsRequired,
        description: text.acceptTermsDescription,
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('bookings')
        .insert({
          user_id: profile.id,
          opportunity_id: opportunity.id,
          notes: `${formData.fullName} | ${formData.email} | ${formData.phone}\n${notes}`,
          status: 'pending'
        });

      if (error) {
        if (error.code === '23505') {
          toast({
            title: text.alreadyBooked,
            description: text.alreadyBookedDescription,
            variant: "destructive"
          });
        } else {
          throw error;
        }
      } else {
        setSuccess(true);
        toast({
          title: text.successTitle,
          description: `${text.successDescription.replace('مقعدك', opportunity.title)}`
        });
      }
    } catch (error: any) {
      toast({
        title: text.errorTitle,
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setNotes("");
    setAcceptTerms(false);
    onOpenChange(false);
  };

  if (success) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="text-center">
          <div className="py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <DialogTitle className="text-2xl mb-2">{text.successMessage}</DialogTitle>
            <DialogDescription className="text-base">
              {text.bookedIn} <strong>{opportunity.title}</strong>
            </DialogDescription>
            
            <div className="mt-6 p-4 bg-primary/10 rounded-lg">
              <div className="flex items-center justify-center gap-2 text-primary font-semibold">
                <Sparkles className="w-5 h-5" />
                {text.points}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {text.pointsAdded}
              </p>
            </div>

            <div className="mt-6 space-y-2">
              <Button className="w-full" onClick={() => navigate('/dashboard')}>
                {text.goToDashboard}
              </Button>
              <Button variant="outline" className="w-full" onClick={handleClose}>
                {text.close}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            {text.bookingTitle} {opportunity.title}
          </DialogTitle>
          <DialogDescription>
            {text.completeBooking}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Opportunity Info */}
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{text.price}</span>
              <span className="font-semibold">{opportunity.price} {text.dzd}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{text.remainingSpots}</span>
              <span className="font-semibold">{opportunity.available_spots}</span>
            </div>
            <div className="flex justify-between text-primary">
              <span>{text.pointsEarned}</span>
              <span className="font-semibold">{text.points}</span>
            </div>
          </div>

          {/* Pre-filled Form Fields */}
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                {text.fullName}
              </Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                placeholder={text.fullName}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {text.email}
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder={text.email}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                {text.phone}
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder={text.phone}
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">{text.additionalNotes}</Label>
            <Textarea
              id="notes"
              placeholder={text.notesPlaceholder}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Terms */}
          <div className="flex items-start gap-2">
            <Checkbox
              id="terms"
              checked={acceptTerms}
              onCheckedChange={(checked) => setAcceptTerms(checked === true)}
            />
            <Label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer">
              {text.termsText}
            </Label>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {text.cancel}
          </Button>
          <Button onClick={handleBook} disabled={loading || !acceptTerms}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                {text.booking}
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4 ml-2" />
                {text.confirmBooking}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
