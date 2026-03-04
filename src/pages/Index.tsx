import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import InteractiveGradient from "@/components/home/InteractiveGradient";

import InnovativeFeatures from "@/components/innovative/InnovativeFeatures";
import AnimatedSection from "@/components/shared/AnimatedSection";
import HowItWorksVideo from "@/components/home/HowItWorksVideo";
import ValueProposition from "@/components/home/ValueProposition";
import AnimatedStats from "@/components/home/AnimatedStats";
import AIServicesPanel from "@/components/ai/AIServicesPanel";
import AnimatedPlatformName from "@/components/home/AnimatedPlatformName";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { GraduationCap, Star, MapPin, MessageCircle, Bell, Megaphone, Compass, BookOpen, Trophy, Award, ArrowLeft, ArrowRight, Sparkles, CheckCircle, Play, Target, Users, Briefcase, Building2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import homepageHero from "@/assets/homepage-hero.png";

export default function Index() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { t, language } = useLanguage();
  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;

  const features = [
    { title: t('nav.opportunities'), to: "/opportunities", icon: Compass, description: language === 'ar' ? "اكتشف مئات الفرص" : "Discover hundreds of opportunities" },
    { title: t('nav.profile'), to: "/profile", icon: Star, description: language === 'ar' ? "أكمل بياناتك" : "Complete your data" },
    { title: language === 'ar' ? "سجل الحضور" : "Attendance", to: "/attendance", icon: Bell, description: language === 'ar' ? "تتبع حضورك" : "Track attendance" },
    { title: language === 'ar' ? "إعلانات المؤسسات" : "Announcements", to: "/ads", icon: Megaphone, description: language === 'ar' ? "انشر فرصتك" : "Post your opportunity" },
    { title: t('nav.reviews'), to: "/reviews", icon: Star, description: language === 'ar' ? "شارك تجربتك" : "Share your experience" },
    { title: language === 'ar' ? "تحديد المواقع" : "Location", to: "/opportunities", icon: MapPin, description: language === 'ar' ? "أقرب الفرص" : "Nearest opportunities" },
    { title: t('nav.guidance'), to: "/guidance", icon: BookOpen, description: language === 'ar' ? "نصائح مهنية" : "Career advice" },
    { title: t('nav.courses'), to: "/courses", icon: GraduationCap, description: language === 'ar' ? "طور مهاراتك" : "Develop your skills" },
    { title: language === 'ar' ? "شهادة التربص" : "Certificate", to: "/certificate", icon: Award, description: language === 'ar' ? "شهادات معتمدة" : "Certified certificates" },
    { title: t('nav.points'), to: "/points", icon: Trophy, description: language === 'ar' ? "اكسب مكافآت" : "Earn rewards" },
    { title: language === 'ar' ? "الدردشة" : "Chat", to: "/chat", icon: MessageCircle, description: language === 'ar' ? "تواصل مباشر" : "Direct communication" },
    { title: t('nav.notifications'), to: "/notifications", icon: Bell, description: language === 'ar' ? "تنبيهات ذكية" : "Smart alerts" },
  ];

  return (
    <div>
      {/* Hero Section - Platform Name Centered Above Image */}
      <section className="relative bg-gradient-to-b from-primary/8 via-background to-background overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl float-animation" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl float-animation" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        </div>
        
        <div className="container mx-auto px-4 py-12 md:py-20 relative z-10">
          {/* Centered Platform Name & Slogan with Animations */}
          <div className="text-center mb-10 md:mb-14 relative">
            {/* Animated Platform Name */}
            <AnimatedPlatformName />
            
            {/* Main Slogan with Fade-in */}
            <p className="text-xl md:text-2xl lg:text-3xl font-semibold text-foreground max-w-4xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '1.5s', animationFillMode: 'both' }}>
              {language === 'ar' 
                ? 'نبدأ بك من حيث ينتهي الآخرون، ونقدم لك الفرص التي تصنع الفارق'
                : 'We start where others end, and offer you opportunities that make a difference'}
            </p>
          </div>

          {/* Hero Image - Full Width Centered */}
          <div className="relative max-w-5xl mx-auto mb-10">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-primary/10">
              <img 
                src={homepageHero} 
                alt={language === 'ar' ? 'منصة تربص بلس للتربص والتوظيف' : 'Taraboss Plus Internship Platform'}
                className="w-full h-auto object-cover"
              />
              {/* Decorative overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/30 via-transparent to-transparent" />
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-accent/20 rounded-full blur-3xl" />
          </div>

          {/* Subtitle & CTA */}
          <div className="text-center space-y-6">
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              {language === 'ar'
                ? 'منصة تربص بلس تربط الطلبة والخريجين بالمؤسسات عبر فرص تربص وتكوين عملي في جميع ولايات الجزائر'
                : 'Taraboss Plus connects students and graduates with organizations through internship and practical training opportunities across all of Algeria'}
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3 justify-center">
              {!user ? (
                <>
                  <Button variant="hero" size="lg" onClick={() => navigate('/auth')}>
                    <GraduationCap className="w-5 h-5 mx-2" />
                    {language === 'ar' ? 'ابدأ الآن مجاناً' : 'Start Free Now'}
                  </Button>
                  <Button variant="outline" size="lg" onClick={() => navigate('/opportunities')}>
                    {language === 'ar' ? 'تصفح الفرص' : 'Browse Opportunities'}
                    <ArrowIcon className="w-4 h-4 mx-2" />
                  </Button>
                </>
              ) : (
                <Button variant="hero" size="lg" onClick={() => navigate('/dashboard')}>
                  {language === 'ar' ? 'لوحة التحكم' : 'Dashboard'}
                  <ArrowIcon className="w-4 h-4 mx-2" />
                </Button>
              )}
            </div>
            
            {/* Stats Badges */}
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              <Badge variant="secondary" className="px-4 py-2">
                <Sparkles className="w-4 h-4 mx-1" />
                {language === 'ar' ? 'مطابقة ذكية 98%' : '98% AI Matching'}
              </Badge>
              <Badge variant="outline" className="px-4 py-2">
                <MapPin className="w-4 h-4 mx-1" />
                {language === 'ar' ? '58 ولاية' : '58 Wilayas'}
              </Badge>
              <Badge variant="outline" className="px-4 py-2">
                <Users className="w-4 h-4 mx-1" />
                {language === 'ar' ? '+1000 فرصة' : '+1000 Opportunities'}
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <AnimatedSection animation="fade-up" className="container mx-auto -mt-16 relative z-10 px-4">
        <InteractiveGradient>
          <div className="px-6 py-10 md:px-14 md:py-14 text-center rounded-xl bg-gradient-brand relative overflow-hidden">
            <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl" />
            <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-xl" />
            
            <div className="flex flex-wrap justify-center gap-3 mb-6">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary" size="lg"><Play className="w-4 h-4 mx-2" />{language === 'ar' ? 'تعرف على خدماتنا' : 'Discover our services'}</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader><DialogTitle>{language === 'ar' ? 'ملخص خدمات منصة تربص بلس' : 'Taraboss Plus Services Summary'}</DialogTitle></DialogHeader>
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    <p className="text-muted-foreground">{language === 'ar' ? 'تقدم منصة تربص بلس مجموعة متنوعة من الخدمات المتكاملة:' : 'Taraboss Plus offers a variety of integrated services:'}</p>
                    <div className="grid gap-3">
                      <div className="p-3 border rounded-lg flex items-start gap-3"><CheckCircle className="w-5 h-5 text-green-500 mt-0.5" /><div><h4 className="font-semibold">{language === 'ar' ? 'فرص التربص المتنوعة' : 'Diverse internship opportunities'}</h4><p className="text-sm text-muted-foreground">{language === 'ar' ? 'آلاف الفرص في جميع التخصصات والولايات' : 'Thousands of opportunities in all specialties'}</p></div></div>
                      <div className="p-3 border rounded-lg flex items-start gap-3"><CheckCircle className="w-5 h-5 text-green-500 mt-0.5" /><div><h4 className="font-semibold">{language === 'ar' ? 'توصيات ذكية' : 'Smart recommendations'}</h4><p className="text-sm text-muted-foreground">{language === 'ar' ? 'الذكاء الاصطناعي يقترح أفضل الفرص لك' : 'AI suggests the best opportunities for you'}</p></div></div>
                      <div className="p-3 border rounded-lg flex items-start gap-3"><CheckCircle className="w-5 h-5 text-green-500 mt-0.5" /><div><h4 className="font-semibold">{language === 'ar' ? 'نظام المكافآت' : 'Rewards system'}</h4><p className="text-sm text-muted-foreground">{language === 'ar' ? 'اكسب نقاط وشارات مع كل إنجاز' : 'Earn points and badges with each achievement'}</p></div></div>
                      <div className="p-3 border rounded-lg flex items-start gap-3"><CheckCircle className="w-5 h-5 text-green-500 mt-0.5" /><div><h4 className="font-semibold">{language === 'ar' ? 'شهادات معتمدة' : 'Certified certificates'}</h4><p className="text-sm text-muted-foreground">{language === 'ar' ? 'احصل على شهادة رقمية عند إنهاء التربص' : 'Get a digital certificate upon completion'}</p></div></div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <Button variant="outline" size="lg" className="bg-white/10 border-white/20 text-primary-foreground hover:bg-white/20" onClick={() => navigate('/opportunities')}>{t('home.hero.secondary')}<ArrowIcon className="w-4 h-4 mx-2" /></Button>
            </div>
            
            {!user && (
              <div className="flex flex-wrap justify-center gap-3 mb-6">
                <Button variant="secondary" onClick={() => navigate('/auth?role=student')}>
                  <GraduationCap className="w-4 h-4 mx-2" />
                  {language === 'ar' ? 'أنا طالب/خريج' : "I'm a Student/Graduate"}
                </Button>
                <Button variant="outline" className="bg-white/10 border-white/20 text-primary-foreground hover:bg-white/20" onClick={() => navigate('/auth?role=organization')}>
                  <Building2 className="w-4 h-4 mx-2" />
                  {language === 'ar' ? 'أنا مؤسسة/شركة' : "I'm a Company/Institution"}
                </Button>
                <Button variant="outline" className="bg-white/10 border-white/20 text-primary-foreground hover:bg-white/20" onClick={() => navigate('/auth?role=consultant')}>
                  <Briefcase className="w-4 h-4 mx-2" />
                  {language === 'ar' ? 'أنا خبير مهني' : "I'm a Career Expert"}
                </Button>
              </div>
            )}
            
            {user && profile && (
              <div className="flex flex-wrap justify-center gap-3 mb-6">
                <Button variant="secondary" onClick={() => navigate('/dashboard')}>{language === 'ar' ? `مرحباً ${profile.full_name?.split(' ')[0] || 'بك'}! انتقل للوحة التحكم` : `Welcome ${profile.full_name?.split(' ')[0] || ''}! Go to dashboard`}<ArrowIcon className="w-4 h-4 mx-2" /></Button>
              </div>
            )}
            
            
          </div>
        </InteractiveGradient>
      </AnimatedSection>

      {/* Why Choose Us - Value Proposition */}
      <ValueProposition />

      {/* AI Services Panel */}
      <AIServicesPanel />

      {/* Animated Statistics */}
      <AnimatedStats />

      {/* How it works - Interactive Video */}
      <HowItWorksVideo />

      <InnovativeFeatures />

      {/* Core Services */}
      <AnimatedSection animation="fade-up" className="container mx-auto py-16 px-4">
        <h2 className="text-2xl font-bold mb-2 text-center">{language === 'ar' ? 'خدمات المنصة الأساسية' : 'Core Services'}</h2>
        <p className="text-muted-foreground text-center mb-8">{language === 'ar' ? 'كل ما تحتاجه لتجربة تربص ناجحة' : 'Everything you need for a successful internship'}</p>
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
          {features.map((f, i) => (
            <AnimatedSection key={f.title} animation="fade-up" delay={i * 0.05}>
              <Card className="hover-scale cursor-pointer group border-primary/10 hover:border-primary/30 h-full" onClick={() => navigate(f.to)}>
                <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-base"><f.icon className="text-primary group-hover:scale-110 transition-transform" />{f.title}</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground">{f.description}</CardContent>
              </Card>
            </AnimatedSection>
          ))}
        </div>
      </AnimatedSection>

      {/* CTA Section */}
      <AnimatedSection animation="scale" className="container mx-auto pb-16 px-4">
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
          <CardContent className="p-8 md:p-12 text-center">
            <h2 className="text-2xl font-bold mb-4">{language === 'ar' ? 'جاهز لبدء رحلتك المهنية؟' : 'Ready to start your career?'}</h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">{language === 'ar' ? 'انضم إلى أكثر من 1000 متربص ناجح استفادوا من منصتنا للحصول على تجربة تربص مميزة' : 'Join over 1000 successful interns who benefited from our platform'}</p>
            <div className="flex flex-wrap justify-center gap-4">
              {!user ? (
                <>
                  <Button variant="hero" size="lg" onClick={() => navigate('/auth')}>{t('home.hero.cta')}<ArrowIcon className="w-4 h-4 mx-2" /></Button>
                  <Button variant="outline" size="lg" onClick={() => navigate('/opportunities')}>{t('home.hero.secondary')}</Button>
                </>
              ) : (
                <Button variant="hero" size="lg" onClick={() => navigate('/opportunities')}>{t('home.hero.secondary')}<ArrowIcon className="w-4 h-4 mx-2" /></Button>
              )}
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
}