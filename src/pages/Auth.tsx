import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Loader2, Eye, EyeOff, GraduationCap, Building2, Shield, UserCheck, ArrowLeft, ArrowRight, Briefcase } from "lucide-react";
import { z } from "zod";
import authHeroImage from "@/assets/auth-hero.png";

type DemoRole = 'admin' | 'student' | 'organization' | 'consultant';

// Updated Demo Accounts with new credentials
const DEMO_ACCOUNTS: Record<DemoRole, { email: string; password: string; nameAr: string; nameEn: string }> = {
  admin: { 
    email: 'admin@tarabossplus.dz', 
    password: 'Admin123@', 
    nameAr: 'مسؤول المنصة', 
    nameEn: 'Platform Admin' 
  },
  student: { 
    email: 'student@tarabossplus.dz', 
    password: 'Student123@', 
    nameAr: 'طالب / خريج', 
    nameEn: 'Student' 
  },
  organization: { 
    email: 'company@tarabossplus.dz', 
    password: 'Company123@', 
    nameAr: 'مؤسسة / شركة', 
    nameEn: 'Company' 
  },
  consultant: { 
    email: 'expert@tarabossplus.dz', 
    password: 'Expert123@', 
    nameAr: 'خبير مهني', 
    nameEn: 'Expert' 
  },
};

export default function Auth() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { signUp, signIn, user, loading: authLoading } = useAuth();
  const { language } = useLanguage();
  const [params] = useSearchParams();
  
  const [role, setRole] = useState<"student" | "organization" | "consultant">("student");
  const [tab, setTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<DemoRole | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeData, setAgreeData] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  // Memoized validation schemas
  const emailSchema = useMemo(() => 
    z.string().email(language === 'ar' ? "البريد الإلكتروني غير صالح" : "Invalid email"),
    [language]
  );
  
  const passwordSchema = useMemo(() => 
    z.string().min(6, language === 'ar' ? "كلمة المرور يجب أن تكون 6 أحرف على الأقل" : "Password must be at least 6 characters"),
    [language]
  );

  useEffect(() => {
    document.title = `${language === 'ar' ? 'تسجيل الدخول' : 'Login'} | ${language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'}`;
    const r = params.get("role");
    if (r === "org") setRole("organization");
  }, [params, language]);

  // Optimized redirect logic with parallel queries
  const redirectBasedOnRole = useCallback(async () => {
    if (!user) return;
    
    try {
      // Run all queries in parallel for better performance
      const [adminRoleResult, consultantResult, profileResult] = await Promise.all([
        supabase.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle(),
        supabase.from('consultants').select('id').eq('user_id', user.id).maybeSingle(),
        supabase.from('profiles').select('role').eq('user_id', user.id).single()
      ]);

      if (adminRoleResult.data) {
        navigate('/admin/dashboard', { replace: true });
        return;
      }

      if (consultantResult.data) {
        navigate('/consultant/dashboard', { replace: true });
        return;
      }

      if (profileResult.data?.role === 'organization') {
        navigate('/company/dashboard', { replace: true });
      } else {
        navigate('/student/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('Error redirecting:', error);
      navigate('/student/dashboard', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user && !authLoading) {
      redirectBasedOnRole();
    }
  }, [user, authLoading, redirectBasedOnRole]);

  const validateForm = useCallback((isRegister: boolean) => {
    try {
      emailSchema.parse(email);
      if (!showForgotPassword) {
        passwordSchema.parse(password);
      }
      if (isRegister && !name.trim()) {
        toast({ 
          title: language === 'ar' ? "خطأ" : "Error", 
          description: language === 'ar' ? "الاسم مطلوب" : "Name required", 
          variant: "destructive" 
        });
        return false;
      }
      if (isRegister && (!agreeTerms || !agreePrivacy || !agreeData)) {
        toast({ 
          title: language === 'ar' ? "خطأ" : "Error", 
          description: language === 'ar' ? "يجب الموافقة على جميع الشروط" : "You must agree to all terms", 
          variant: "destructive" 
        });
        return false;
      }
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({ 
          title: language === 'ar' ? "خطأ" : "Error", 
          description: error.errors[0].message, 
          variant: "destructive" 
        });
      }
      return false;
    }
  }, [email, password, name, agreeTerms, agreePrivacy, agreeData, emailSchema, passwordSchema, toast, language, showForgotPassword]);

  const onRegister = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(true)) return;
    setLoading(true);
    
    try {
      // For consultant, we store as student in profiles but create a consultant record
      const profileRole = role === 'consultant' ? 'student' : role;
      const { error } = await signUp(email, password, { full_name: name, role: profileRole });
      
      if (error) {
        const errorMessage = error.message?.includes('already registered') 
          ? (language === 'ar' ? 'هذا البريد الإلكتروني مسجل مسبقاً' : 'This email is already registered')
          : (language === 'ar' ? 'حدث خطأ أثناء إنشاء الحساب' : 'Error creating account');
        toast({ title: language === 'ar' ? "خطأ" : "Error", description: errorMessage, variant: "destructive" });
      } else {
        // If registering as consultant, create consultant record
        if (role === 'consultant') {
          const { data: { user: newUser } } = await supabase.auth.getUser();
          if (newUser) {
            await supabase.from('consultants').upsert({
              user_id: newUser.id,
              full_name: name,
              full_name_ar: name,
              specialization: 'Career Consulting',
              specialization_ar: 'استشارات مهنية',
              session_price: 0,
              session_duration_minutes: 30,
              years_of_experience: 1,
              is_active: false, // Pending approval
              session_types: ['chat']
            }, { onConflict: 'user_id' });
          }
        }
        
        toast({ 
          title: language === 'ar' ? "تم إنشاء الحساب بنجاح" : "Account created successfully", 
          description: role === 'consultant' 
            ? (language === 'ar' ? "سيتم مراجعة طلبك من قبل الإدارة" : "Your request will be reviewed by admin")
            : (language === 'ar' ? "مرحباً بك في تربص بلس" : "Welcome to Taraboss Plus")
        });
        
        const redirectPath = role === 'organization' 
          ? '/company/dashboard' 
          : role === 'consultant' 
            ? '/consultant/dashboard' 
            : '/student/dashboard';
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      toast({ 
        title: language === 'ar' ? "خطأ" : "Error", 
        description: language === 'ar' ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred', 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  }, [validateForm, signUp, email, password, name, role, toast, language, navigate]);

  const onLogin = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(false)) return;
    setLoading(true);
    
    try {
      const { error } = await signIn(email, password);
      if (error) {
        const errorMessage = error.message?.includes('Invalid login') 
          ? (language === 'ar' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة' : 'Incorrect email or password')
          : (language === 'ar' ? 'حدث خطأ أثناء تسجيل الدخول' : 'Error logging in');
        toast({ title: language === 'ar' ? "خطأ" : "Error", description: errorMessage, variant: "destructive" });
      } else {
        toast({ 
          title: language === 'ar' ? "تم تسجيل الدخول" : "Logged in", 
          description: language === 'ar' ? "مرحباً بعودتك!" : "Welcome back!" 
        });
      }
    } catch (err) {
      toast({ 
        title: language === 'ar' ? "خطأ" : "Error", 
        description: language === 'ar' ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred', 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  }, [validateForm, signIn, email, password, toast, language]);

  const onForgotPassword = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      emailSchema.parse(email);
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({ 
          title: language === 'ar' ? "خطأ" : "Error", 
          description: error.errors[0].message, 
          variant: "destructive" 
        });
      }
      return;
    }
    
    setLoading(true);
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?reset=true`,
      });
      
      if (error) {
        toast({ 
          title: language === 'ar' ? "خطأ" : "Error", 
          description: language === 'ar' ? 'حدث خطأ أثناء إرسال رابط إعادة التعيين' : 'Error sending reset link', 
          variant: "destructive" 
        });
      } else {
        setResetEmailSent(true);
        toast({ 
          title: language === 'ar' ? "تم الإرسال" : "Email Sent", 
          description: language === 'ar' ? "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني" : "Password reset link has been sent to your email" 
        });
      }
    } catch (err) {
      toast({ 
        title: language === 'ar' ? "خطأ" : "Error", 
        description: language === 'ar' ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred', 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  }, [email, emailSchema, toast, language]);

  const loginAsDemo = useCallback(async (demoRole: DemoRole) => {
    setDemoLoading(demoRole);
    const account = DEMO_ACCOUNTS[demoRole];
    
    try {
      let { error } = await signIn(account.email, account.password);
      
      if (error?.message?.includes("Invalid login")) {
        // Account doesn't exist, create it
        const profileRole = demoRole === 'admin' || demoRole === 'consultant' ? 'student' : demoRole;
        const { error: signUpError } = await signUp(account.email, account.password, { 
          full_name: language === 'ar' ? account.nameAr : account.nameEn, 
          role: profileRole 
        });
        
        if (!signUpError) {
          await new Promise(resolve => setTimeout(resolve, 500));
          const { error: loginError } = await signIn(account.email, account.password);
          
          if (loginError) throw new Error(loginError.message);
          
          const { data: { user: newUser } } = await supabase.auth.getUser();
          
          if (newUser && demoRole === 'admin') {
            await supabase.from('user_roles').upsert({ 
              user_id: newUser.id, 
              role: 'admin' 
            }, { onConflict: 'user_id,role' });
          }
          
          if (newUser && demoRole === 'consultant') {
            await supabase.from('consultants').upsert({
              user_id: newUser.id,
              full_name: language === 'ar' ? account.nameAr : account.nameEn,
              full_name_ar: account.nameAr,
              specialization: 'Career Development',
              specialization_ar: 'تطوير المسار المهني',
              session_price: 2000,
              session_duration_minutes: 60,
              years_of_experience: 10,
              is_active: true,
              session_types: ['chat', 'voice', 'video']
            }, { onConflict: 'user_id' });
          }
        } else {
          throw new Error(signUpError.message);
        }
      } else if (error) {
        throw new Error(error.message);
      }
      
      toast({ 
        title: language === 'ar' ? "تم تسجيل الدخول" : "Logged in", 
        description: language === 'ar' ? "مرحباً بك في الحساب التجريبي" : "Welcome to the demo account" 
      });
      
      const redirectPath = {
        admin: '/admin/dashboard',
        consultant: '/consultant/dashboard',
        organization: '/company/dashboard',
        student: '/student/dashboard'
      }[demoRole];
      
      setTimeout(() => navigate(redirectPath, { replace: true }), 100);
      
    } catch (err: any) {
      toast({ 
        title: language === 'ar' ? "خطأ" : "Error", 
        description: language === 'ar' ? "حدث خطأ أثناء تسجيل الدخول، حاول مرة أخرى" : "An error occurred during login, please try again", 
        variant: "destructive" 
      });
      console.error('Demo login error:', err);
    } finally {
      setDemoLoading(null);
    }
  }, [signIn, signUp, language, toast, navigate]);

  // Loading state - Minimal and fast
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }

  // Forgot Password View
  if (showForgotPassword) {
    return (
      <div className="min-h-screen bg-background flex flex-col" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        {/* Simple Header */}
        <header className="py-4 px-4 sm:px-6 border-b border-border bg-card/50">
          <div className="container mx-auto flex items-center justify-between">
            <a href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg sm:text-xl">T+</span>
              </div>
              <span className="text-lg sm:text-xl font-bold text-foreground">{language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'}</span>
            </a>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center py-6 px-4">
          <div className="w-full max-w-md space-y-6">
            {/* Back Button */}
            <button 
              onClick={() => { setShowForgotPassword(false); setResetEmailSent(false); }}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {language === 'ar' ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
              <span className="text-sm">{language === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to Login'}</span>
            </button>

            <div className="bg-card rounded-xl p-5 sm:p-6 border border-border shadow-sm">
              <div className="text-center space-y-2 mb-6">
                <h1 className="text-xl sm:text-2xl font-bold text-foreground">
                  {language === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot Password?'}
                </h1>
                <p className="text-muted-foreground text-sm">
                  {language === 'ar' 
                    ? 'أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة تعيين كلمة المرور' 
                    : "Enter your email and we'll send you a password reset link"}
                </p>
              </div>

              {resetEmailSent ? (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-foreground font-medium">
                    {language === 'ar' ? 'تم إرسال الرابط!' : 'Link Sent!'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'ar' 
                      ? 'تحقق من بريدك الإلكتروني واتبع الرابط لإعادة تعيين كلمة المرور' 
                      : 'Check your email and follow the link to reset your password'}
                  </p>
                  <Button 
                    onClick={() => { setShowForgotPassword(false); setResetEmailSent(false); }}
                    className="w-full h-11 mt-4"
                  >
                    {language === 'ar' ? 'العودة لتسجيل الدخول' : 'Back to Login'}
                  </Button>
                </div>
              ) : (
                <form onSubmit={onForgotPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email" className="text-sm">
                      {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                    </Label>
                    <Input 
                      id="reset-email" 
                      type="email" 
                      dir="ltr" 
                      placeholder="example@email.com" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      required 
                      className="bg-background text-left h-11"
                      autoComplete="email"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-11 bg-primary hover:bg-primary/90" 
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin me-2" />
                        <span>{language === 'ar' ? 'جاري الإرسال...' : 'Sending...'}</span>
                      </>
                    ) : (
                      <span>{language === 'ar' ? 'إرسال رابط إعادة التعيين' : 'Send Reset Link'}</span>
                    )}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Simple Header with Logo Only */}
      <header className="py-3 sm:py-4 px-4 sm:px-6 border-b border-border bg-card/50">
        <div className="container mx-auto flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg sm:text-xl">T+</span>
            </div>
            <span className="text-lg sm:text-xl font-bold text-foreground">{language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'}</span>
          </a>
          <a href="/" className="text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors">
            {language === 'ar' ? '← العودة' : '← Back'}
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col py-4 sm:py-8 px-4">
        {/* Hero Image Section - Visible on all devices */}
        <div className="w-full max-w-5xl mx-auto mb-6 sm:mb-8">
          <div className="relative rounded-2xl overflow-hidden shadow-elegant">
            <img 
              src={authHeroImage} 
              alt={language === 'ar' ? 'تسجيل الدخول - تربص بلس' : 'Login - Taraboss Plus'} 
              className="w-full h-40 sm:h-56 md:h-72 lg:h-80 object-cover"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-center">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground mb-1 sm:mb-2">
                {language === 'ar' ? 'انضم إلى مجتمعنا' : 'Join Our Community'}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
                {language === 'ar' 
                  ? 'سجّل الآن واكتشف فرص التربصات الميدانية والإرشاد المهني' 
                  : "Register now and discover internship opportunities & career guidance"}
              </p>
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className="w-full max-w-md mx-auto space-y-4 sm:space-y-6">
            {/* Title */}
            <div className="text-center space-y-1 sm:space-y-2">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">
                {language === 'ar' ? 'مرحباً بك في تربص بلس' : 'Welcome to Taraboss Plus'}
              </h1>
              <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
                {language === 'ar' 
                  ? 'منصة فرص التربصات الميدانية و المرافقة المهنية الأولى في الجزائر' 
                  : "Algeria's #1 Platform for Internship Opportunities & Career Guidance"}
              </p>
            </div>

          {/* Demo Accounts Section */}
          <div className="bg-muted/30 rounded-xl p-3 sm:p-4 border border-border">
            <h2 className="text-xs sm:text-sm font-semibold mb-2 sm:mb-3 text-foreground flex items-center gap-2">
              🚀 {language === 'ar' ? 'تجربة سريعة' : 'Quick Demo'}
            </h2>
            <div className="grid gap-2 grid-cols-2">
              {[
                { role: 'student' as DemoRole, icon: GraduationCap, labelAr: 'طالب', labelEn: 'Student', color: 'text-primary' },
                { role: 'organization' as DemoRole, icon: Building2, labelAr: 'مؤسسة', labelEn: 'Company', color: 'text-blue-600' },
                { role: 'consultant' as DemoRole, icon: UserCheck, labelAr: 'خبير', labelEn: 'Expert', color: 'text-green-600' },
                { role: 'admin' as DemoRole, icon: Shield, labelAr: 'مسؤول', labelEn: 'Admin', color: 'text-red-600' },
              ].map(({ role: demoRole, icon: Icon, labelAr, labelEn, color }) => (
                <Button 
                  key={demoRole}
                  onClick={() => loginAsDemo(demoRole)} 
                  disabled={demoLoading !== null || loading} 
                  variant="outline" 
                  size="sm"
                  className="h-10 sm:h-12 flex items-center justify-center gap-2 hover:bg-accent/50 transition-all text-xs sm:text-sm"
                >
                  {demoLoading === demoRole ? (
                    <Loader2 className={`h-3 w-3 sm:h-4 sm:w-4 animate-spin ${color}`} />
                  ) : (
                    <Icon className={`h-3 w-3 sm:h-4 sm:w-4 ${color}`} />
                  )}
                  <span className="font-medium">{language === 'ar' ? labelAr : labelEn}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                {language === 'ar' ? 'أو' : 'OR'}
              </span>
            </div>
          </div>

          {/* Login/Register Form */}
          <div className="bg-card rounded-xl p-4 sm:p-5 border border-border shadow-sm">
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="grid w-full grid-cols-2 mb-4 sm:mb-5 h-10 sm:h-11">
                <TabsTrigger value="login" className="text-xs sm:text-sm h-full">
                  {language === 'ar' ? 'تسجيل الدخول' : 'Login'}
                </TabsTrigger>
                <TabsTrigger value="register" className="text-xs sm:text-sm h-full">
                  {language === 'ar' ? 'حساب جديد' : 'Register'}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-3 sm:space-y-4 mt-0">
                <form onSubmit={onLogin} className="space-y-3 sm:space-y-4">
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="login-email" className="text-xs sm:text-sm">
                      {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                    </Label>
                    <Input 
                      id="login-email" 
                      type="email" 
                      dir="ltr" 
                      placeholder="example@email.com" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      required 
                      className="bg-background text-left h-10 sm:h-11 text-sm"
                      autoComplete="email"
                    />
                  </div>
                  <div className="space-y-1.5 sm:space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="login-password" className="text-xs sm:text-sm">
                        {language === 'ar' ? 'كلمة المرور' : 'Password'}
                      </Label>
                      <button 
                        type="button"
                        onClick={() => setShowForgotPassword(true)}
                        className="text-xs text-primary hover:underline"
                      >
                        {language === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                      </button>
                    </div>
                    <div className="relative">
                      <Input 
                        id="login-password" 
                        type={showPassword ? "text" : "password"} 
                        placeholder="••••••••" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                        className="bg-background h-10 sm:h-11 pe-10 text-sm"
                        autoComplete="current-password"
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)} 
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-10 sm:h-11 bg-primary hover:bg-primary/90 text-sm sm:text-base font-medium" 
                    disabled={loading || demoLoading !== null}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin me-2" />
                        <span>{language === 'ar' ? 'جاري الدخول...' : 'Logging in...'}</span>
                      </>
                    ) : (
                      <span>{language === 'ar' ? 'تسجيل الدخول' : 'Login'}</span>
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="space-y-3 sm:space-y-4 mt-0">
                <form onSubmit={onRegister} className="space-y-3 sm:space-y-4">
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label className="text-xs sm:text-sm">{language === 'ar' ? 'نوع الحساب' : 'Account Type'}</Label>
                    <RadioGroup 
                      dir={language === 'ar' ? 'rtl' : 'ltr'} 
                      value={role} 
                      onValueChange={(v) => setRole(v as "student" | "organization" | "consultant")} 
                      className="grid grid-cols-3 gap-2"
                    >
                      <div className={`flex flex-col items-center gap-1.5 p-2.5 sm:p-3 rounded-lg border-2 cursor-pointer transition-all ${role === 'student' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                        <RadioGroupItem value="student" id="student" className="sr-only" />
                        <Label htmlFor="student" className="flex flex-col items-center gap-1.5 cursor-pointer text-center">
                          <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500" />
                          <span className="text-[10px] sm:text-xs font-medium">{language === 'ar' ? 'طالب / خريج' : 'Student'}</span>
                        </Label>
                      </div>
                      <div className={`flex flex-col items-center gap-1.5 p-2.5 sm:p-3 rounded-lg border-2 cursor-pointer transition-all ${role === 'organization' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                        <RadioGroupItem value="organization" id="org" className="sr-only" />
                        <Label htmlFor="org" className="flex flex-col items-center gap-1.5 cursor-pointer text-center">
                          <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-green-500" />
                          <span className="text-[10px] sm:text-xs font-medium">{language === 'ar' ? 'مؤسسة / شركة' : 'Company'}</span>
                        </Label>
                      </div>
                      <div className={`flex flex-col items-center gap-1.5 p-2.5 sm:p-3 rounded-lg border-2 cursor-pointer transition-all ${role === 'consultant' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}>
                        <RadioGroupItem value="consultant" id="consultant" className="sr-only" />
                        <Label htmlFor="consultant" className="flex flex-col items-center gap-1.5 cursor-pointer text-center">
                          <Briefcase className="h-5 w-5 sm:h-6 sm:w-6 text-purple-500" />
                          <span className="text-[10px] sm:text-xs font-medium">{language === 'ar' ? 'خبير مهني' : 'Expert'}</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="name" className="text-xs sm:text-sm">{language === 'ar' ? 'الاسم الكامل' : 'Full Name'}</Label>
                    <Input 
                      id="name" 
                      dir={language === 'ar' ? 'rtl' : 'ltr'} 
                      placeholder={role === 'organization' ? (language === 'ar' ? 'اسم المؤسسة' : 'Company name') : (language === 'ar' ? 'أدخل اسمك الكامل' : 'Enter your full name')} 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      required 
                      className="bg-background h-10 sm:h-11 text-sm"
                      autoComplete="name"
                    />
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="email-reg" className="text-xs sm:text-sm">{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</Label>
                    <Input 
                      id="email-reg" 
                      type="email" 
                      dir="ltr" 
                      placeholder="example@email.com" 
                      value={email} 
                      onChange={(e) => setEmail(e.target.value)} 
                      required 
                      className="bg-background text-left h-10 sm:h-11 text-sm"
                      autoComplete="email"
                    />
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="password-reg" className="text-xs sm:text-sm">{language === 'ar' ? 'كلمة المرور' : 'Password'}</Label>
                    <div className="relative">
                      <Input 
                        id="password-reg" 
                        type={showPassword ? "text" : "password"} 
                        placeholder="••••••••" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                        className="bg-background h-10 sm:h-11 pe-10 text-sm"
                        autoComplete="new-password"
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)} 
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {language === 'ar' ? '6 أحرف على الأقل' : 'At least 6 characters'}
                    </p>
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={agreeTerms} 
                        onChange={(e) => setAgreeTerms(e.target.checked)} 
                        className="rounded border-border mt-0.5 sm:mt-1" 
                      />
                      <span className="text-muted-foreground text-xs">
                        {language === 'ar' ? 'أوافق على ' : 'I agree to '}
                        <span className="text-primary hover:underline cursor-pointer">
                          {language === 'ar' ? 'الشروط والأحكام' : 'terms and conditions'}
                        </span>
                      </span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={agreePrivacy} 
                        onChange={(e) => setAgreePrivacy(e.target.checked)} 
                        className="rounded border-border mt-0.5 sm:mt-1" 
                      />
                      <span className="text-muted-foreground text-xs">
                        {language === 'ar' ? 'أوافق على ' : 'I agree to '}
                        <span className="text-primary hover:underline cursor-pointer">
                          {language === 'ar' ? 'سياسة الخصوصية' : 'privacy policy'}
                        </span>
                      </span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={agreeData} 
                        onChange={(e) => setAgreeData(e.target.checked)} 
                        className="rounded border-border mt-0.5 sm:mt-1" 
                      />
                      <span className="text-muted-foreground text-xs">
                        {language === 'ar' ? 'أوافق على معالجة بياناتي الشخصية' : 'I agree to the processing of my personal data'}
                      </span>
                    </label>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full h-10 sm:h-11 bg-primary hover:bg-primary/90 text-sm sm:text-base font-medium" 
                    disabled={loading || demoLoading !== null}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin me-2" />
                        <span>{language === 'ar' ? 'جاري التسجيل...' : 'Registering...'}</span>
                      </>
                    ) : (
                      <span>{language === 'ar' ? 'إنشاء حساب' : 'Create Account'}</span>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground">
            {language === 'ar' ? '© 2025 تربص بلس - جميع الحقوق محفوظة' : '© 2025 Taraboss Plus - All rights reserved'}
          </p>
        </div>
      </main>
    </div>
  );
}
