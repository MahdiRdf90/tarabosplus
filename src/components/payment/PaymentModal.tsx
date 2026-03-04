import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Smartphone, Building2, CheckCircle2, Loader2, FileText, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import InvoicePDF from "./InvoicePDF";

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  courseId: string;
  courseTitle: string;
  price: string;
  onSuccess?: () => void;
}

interface InvoiceData {
  transactionId: string;
  courseTitle: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  studentName: string;
  studentEmail: string;
}

export default function PaymentModal({ 
  open, 
  onClose, 
  courseId, 
  courseTitle, 
  price,
  onSuccess 
}: PaymentModalProps) {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [step, setStep] = useState<'method' | 'details' | 'processing' | 'success' | 'invoice'>('method');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'ccp' | 'edahabia'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    name: '',
    ccpNumber: '',
    ccpKey: ''
  });

  const priceNumber = parseFloat(price.replace(/[^\d]/g, ''));

  const handlePayment = async () => {
    if (!user) {
      toast.error(language === 'ar' ? 'يجب تسجيل الدخول أولاً' : 'Please login first');
      return;
    }

    setStep('processing');
    setIsProcessing(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      // Get user's profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile) {
        throw new Error('Profile not found');
      }

      const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const paymentDate = new Date().toISOString();

      // Create enrollment record
      const { error } = await supabase
        .from('course_enrollments')
        .insert({
          user_id: profile.id,
          course_id: courseId,
          course_title: courseTitle,
          amount: priceNumber,
          payment_status: 'completed',
          payment_method: paymentMethod,
          transaction_id: transactionId
        });

      if (error) throw error;

      // Store invoice data for display
      setInvoiceData({
        transactionId,
        courseTitle,
        amount: priceNumber,
        paymentMethod,
        paymentDate,
        studentName: profile.full_name || (language === 'ar' ? 'متدرب' : 'Student'),
        studentEmail: profile.email || ''
      });

      // Send enrollment email notification
      if (profile.email) {
        try {
          await supabase.functions.invoke('send-enrollment-email', {
            body: {
              studentName: profile.full_name || 'متدرب',
              studentEmail: profile.email,
              courseTitle,
              transactionId,
              amount: priceNumber,
              paymentMethod,
              enrolledAt: paymentDate
            }
          });
        } catch (emailError) {
          console.error('Failed to send email notification:', emailError);
        }
      }

      setStep('success');
      toast.success(language === 'ar' ? 'تم التسجيل بنجاح!' : 'Successfully enrolled!');
      onSuccess?.();
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(language === 'ar' ? 'حدث خطأ في الدفع' : 'Payment error occurred');
      setStep('method');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setStep('method');
    setInvoiceData(null);
    setFormData({
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      name: '',
      ccpNumber: '',
      ccpKey: ''
    });
    onClose();
  };

  const renderMethodSelection = () => (
    <div className="space-y-4">
      <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as typeof paymentMethod)}>
        <div className="flex items-center space-x-3 rtl:space-x-reverse p-4 border rounded-lg hover:border-primary/50 cursor-pointer transition-colors">
          <RadioGroupItem value="card" id="card" />
          <Label htmlFor="card" className="flex items-center gap-3 cursor-pointer flex-1">
            <CreditCard className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">{language === 'ar' ? 'بطاقة بنكية' : 'Bank Card'}</p>
              <p className="text-xs text-muted-foreground">Visa, Mastercard, CIB</p>
            </div>
          </Label>
        </div>
        
        <div className="flex items-center space-x-3 rtl:space-x-reverse p-4 border rounded-lg hover:border-primary/50 cursor-pointer transition-colors">
          <RadioGroupItem value="ccp" id="ccp" />
          <Label htmlFor="ccp" className="flex items-center gap-3 cursor-pointer flex-1">
            <Building2 className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">{language === 'ar' ? 'حساب بريدي CCP' : 'CCP Account'}</p>
              <p className="text-xs text-muted-foreground">{language === 'ar' ? 'بريد الجزائر' : 'Algérie Poste'}</p>
            </div>
          </Label>
        </div>
        
        <div className="flex items-center space-x-3 rtl:space-x-reverse p-4 border rounded-lg hover:border-primary/50 cursor-pointer transition-colors">
          <RadioGroupItem value="edahabia" id="edahabia" />
          <Label htmlFor="edahabia" className="flex items-center gap-3 cursor-pointer flex-1">
            <Smartphone className="w-5 h-5 text-primary" />
            <div>
              <p className="font-medium">{language === 'ar' ? 'الذهبية' : 'Edahabia'}</p>
              <p className="text-xs text-muted-foreground">{language === 'ar' ? 'الدفع الإلكتروني' : 'Electronic Payment'}</p>
            </div>
          </Label>
        </div>
      </RadioGroup>
      
      <div className="pt-4 border-t">
        <div className="flex justify-between items-center mb-4">
          <span className="text-muted-foreground">{language === 'ar' ? 'المبلغ الإجمالي:' : 'Total Amount:'}</span>
          <Badge variant="secondary" className="text-lg px-3 py-1">{price}</Badge>
        </div>
        <Button className="w-full" onClick={() => setStep('details')}>
          {language === 'ar' ? 'متابعة' : 'Continue'}
        </Button>
      </div>
    </div>
  );

  const renderPaymentDetails = () => (
    <div className="space-y-4">
      {paymentMethod === 'card' && (
        <>
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'اسم حامل البطاقة' : 'Cardholder Name'}</Label>
            <Input 
              placeholder={language === 'ar' ? 'الاسم كما يظهر على البطاقة' : 'Name as it appears on card'}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'رقم البطاقة' : 'Card Number'}</Label>
            <Input 
              placeholder="1234 5678 9012 3456"
              value={formData.cardNumber}
              onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })}
              maxLength={19}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{language === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date'}</Label>
              <Input 
                placeholder="MM/YY"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                maxLength={5}
              />
            </div>
            <div className="space-y-2">
              <Label>CVV</Label>
              <Input 
                placeholder="123"
                type="password"
                value={formData.cvv}
                onChange={(e) => setFormData({ ...formData, cvv: e.target.value })}
                maxLength={4}
              />
            </div>
          </div>
        </>
      )}
      
      {(paymentMethod === 'ccp' || paymentMethod === 'edahabia') && (
        <>
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'رقم الحساب' : 'Account Number'}</Label>
            <Input 
              placeholder={paymentMethod === 'ccp' ? '12345678 CLÉ 99' : '1234567890123456'}
              value={formData.ccpNumber}
              onChange={(e) => setFormData({ ...formData, ccpNumber: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'رمز التأكيد' : 'Confirmation Code'}</Label>
            <Input 
              placeholder="******"
              type="password"
              value={formData.ccpKey}
              onChange={(e) => setFormData({ ...formData, ccpKey: e.target.value })}
            />
          </div>
        </>
      )}
      
      <div className="pt-4 border-t flex gap-3">
        <Button variant="outline" onClick={() => setStep('method')} className="flex-1">
          {language === 'ar' ? 'رجوع' : 'Back'}
        </Button>
        <Button onClick={handlePayment} className="flex-1">
          {language === 'ar' ? `دفع ${price}` : `Pay ${price}`}
        </Button>
      </div>
    </div>
  );

  const renderProcessing = () => (
    <div className="py-8 text-center space-y-4">
      <Loader2 className="w-16 h-16 mx-auto text-primary animate-spin" />
      <h3 className="text-lg font-semibold">
        {language === 'ar' ? 'جارٍ معالجة الدفع...' : 'Processing Payment...'}
      </h3>
      <p className="text-muted-foreground">
        {language === 'ar' ? 'يرجى الانتظار وعدم إغلاق هذه النافذة' : 'Please wait and do not close this window'}
      </p>
    </div>
  );

  const renderSuccess = () => (
    <div className="py-8 text-center space-y-4">
      <CheckCircle2 className="w-16 h-16 mx-auto text-green-500" />
      <h3 className="text-lg font-semibold text-green-600">
        {language === 'ar' ? 'تم الدفع بنجاح!' : 'Payment Successful!'}
      </h3>
      <p className="text-muted-foreground">
        {language === 'ar' ? 'تم تسجيلك في الدورة بنجاح' : 'You have been successfully enrolled in the course'}
      </p>
      <Badge variant="secondary">{courseTitle}</Badge>
      
      <div className="pt-4 flex flex-col gap-3">
        <Button onClick={() => setStep('invoice')} className="w-full">
          <FileText className="w-4 h-4 mx-1" />
          {language === 'ar' ? 'عرض وتحميل الفاتورة' : 'View & Download Invoice'}
        </Button>
        <Button variant="outline" onClick={handleClose}>
          {language === 'ar' ? 'إغلاق' : 'Close'}
          <ArrowRight className="w-4 h-4 mx-1" />
        </Button>
      </div>
    </div>
  );

  const renderInvoice = () => (
    <div className="space-y-4">
      {invoiceData && (
        <InvoicePDF 
          data={invoiceData} 
          onClose={handleClose}
        />
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className={step === 'invoice' ? 'max-w-2xl max-h-[90vh] overflow-y-auto' : 'max-w-md'}>
        <DialogHeader>
          <DialogTitle>
            {step === 'method' && (language === 'ar' ? 'اختر طريقة الدفع' : 'Choose Payment Method')}
            {step === 'details' && (language === 'ar' ? 'تفاصيل الدفع' : 'Payment Details')}
            {step === 'processing' && (language === 'ar' ? 'جارٍ المعالجة' : 'Processing')}
            {step === 'success' && (language === 'ar' ? 'نجاح!' : 'Success!')}
            {step === 'invoice' && (language === 'ar' ? 'فاتورة الدفع' : 'Payment Invoice')}
          </DialogTitle>
          {step === 'method' && (
            <DialogDescription>
              {language === 'ar' ? `التسجيل في: ${courseTitle}` : `Enrolling in: ${courseTitle}`}
            </DialogDescription>
          )}
        </DialogHeader>
        
        {step === 'method' && renderMethodSelection()}
        {step === 'details' && renderPaymentDetails()}
        {step === 'processing' && renderProcessing()}
        {step === 'success' && renderSuccess()}
        {step === 'invoice' && renderInvoice()}
      </DialogContent>
    </Dialog>
  );
}
