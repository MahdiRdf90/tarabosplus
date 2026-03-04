import { useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Play, Pause, CheckCircle, GraduationCap, Building2, FileText, Search, Send, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function HowItWorksVideo() {
  const { language } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const studentSteps = [
    {
      icon: GraduationCap,
      title: language === 'ar' ? 'إنشاء حساب' : 'Create Account',
      description: language === 'ar' ? 'سجّل مجاناً ببريدك الإلكتروني' : 'Register free with your email'
    },
    {
      icon: FileText,
      title: language === 'ar' ? 'إكمال الملف' : 'Complete Profile',
      description: language === 'ar' ? 'أضف مهاراتك وخبراتك' : 'Add your skills and experience'
    },
    {
      icon: Search,
      title: language === 'ar' ? 'استكشاف الفرص' : 'Explore Opportunities',
      description: language === 'ar' ? 'تصفح أو استخدم التوصيات الذكية' : 'Browse or use smart recommendations'
    },
    {
      icon: Send,
      title: language === 'ar' ? 'التقديم' : 'Apply',
      description: language === 'ar' ? 'قدّم على الفرصة المناسبة' : 'Apply for the right opportunity'
    }
  ];

  const orgSteps = [
    {
      icon: Building2,
      title: language === 'ar' ? 'تسجيل المؤسسة' : 'Register Organization',
      description: language === 'ar' ? 'أنشئ حساب مؤسستك' : 'Create your organization account'
    },
    {
      icon: FileText,
      title: language === 'ar' ? 'نشر العروض' : 'Post Opportunities',
      description: language === 'ar' ? 'أضف فرص التربص المتاحة' : 'Add available internship opportunities'
    },
    {
      icon: Users,
      title: language === 'ar' ? 'استقبال الطلبات' : 'Receive Applications',
      description: language === 'ar' ? 'راجع طلبات المتقدمين' : 'Review applicant requests'
    },
    {
      icon: CheckCircle,
      title: language === 'ar' ? 'اختيار الطلبة' : 'Select Students',
      description: language === 'ar' ? 'اختر المتربصين المناسبين' : 'Choose suitable interns'
    }
  ];

  const handlePlay = () => {
    setIsPlaying(true);
    setCurrentStep(0);
    
    // Animate through steps
    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= 7) {
          clearInterval(interval);
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2000);
  };

  return (
    <section className="container mx-auto py-16 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-3">
          {language === 'ar' ? 'كيف تعمل منصة تربص بلس؟' : 'How does Taraboss Plus work?'}
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          {language === 'ar' 
            ? 'شاهد كيف يمكنك الاستفادة من المنصة سواء كنت طالباً أو مؤسسة' 
            : 'Watch how you can benefit from the platform as a student or organization'}
        </p>
      </motion.div>

      {/* Interactive Demo Video Section */}
      <div className="max-w-5xl mx-auto">
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-background to-accent/5 overflow-hidden">
          <CardContent className="p-6 md:p-10">
            
            {/* Play Button */}
            {!isPlaying && (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center mb-8"
              >
                <Button 
                  variant="hero" 
                  size="lg" 
                  onClick={handlePlay}
                  className="gap-3 text-lg px-8 py-6"
                >
                  <Play className="w-6 h-6" />
                  {language === 'ar' ? 'شاهد كيف تعمل المنصة' : 'Watch how it works'}
                </Button>
                <p className="text-sm text-muted-foreground mt-3">
                  {language === 'ar' ? 'عرض تفاعلي - أقل من دقيقتين' : 'Interactive demo - less than 2 minutes'}
                </p>
              </motion.div>
            )}

            {/* Student Journey */}
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">
                  {language === 'ar' ? 'رحلة الطالب' : 'Student Journey'}
                </h3>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {studentSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0.5, scale: 0.95 }}
                    animate={{ 
                      opacity: isPlaying && currentStep >= index ? 1 : 0.5,
                      scale: isPlaying && currentStep === index ? 1.05 : 1,
                      borderColor: isPlaying && currentStep >= index ? 'hsl(var(--primary))' : 'hsl(var(--border))'
                    }}
                    transition={{ duration: 0.3 }}
                    className={`relative p-4 rounded-xl border-2 bg-card transition-all ${
                      isPlaying && currentStep >= index ? 'shadow-elegant' : ''
                    }`}
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors ${
                        isPlaying && currentStep >= index 
                          ? 'bg-primary text-primary-foreground' 
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        <step.icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs text-muted-foreground mb-1">
                        {language === 'ar' ? `الخطوة ${index + 1}` : `Step ${index + 1}`}
                      </span>
                      <h4 className="font-medium text-sm mb-1">{step.title}</h4>
                      <p className="text-xs text-muted-foreground">{step.description}</p>
                    </div>
                    
                    {/* Connecting line */}
                    {index < studentSteps.length - 1 && (
                      <div className={`hidden md:block absolute top-1/2 -right-2 w-4 h-0.5 transition-colors ${
                        isPlaying && currentStep > index ? 'bg-primary' : 'bg-border'
                      }`} />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Organization Journey */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-accent" />
                </div>
                <h3 className="text-lg font-semibold">
                  {language === 'ar' ? 'رحلة المؤسسة' : 'Organization Journey'}
                </h3>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {orgSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0.5, scale: 0.95 }}
                    animate={{ 
                      opacity: isPlaying && currentStep >= index + 4 ? 1 : 0.5,
                      scale: isPlaying && currentStep === index + 4 ? 1.05 : 1,
                      borderColor: isPlaying && currentStep >= index + 4 ? 'hsl(var(--accent))' : 'hsl(var(--border))'
                    }}
                    transition={{ duration: 0.3 }}
                    className={`relative p-4 rounded-xl border-2 bg-card transition-all ${
                      isPlaying && currentStep >= index + 4 ? 'shadow-elegant' : ''
                    }`}
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors ${
                        isPlaying && currentStep >= index + 4 
                          ? 'bg-accent text-accent-foreground' 
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        <step.icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs text-muted-foreground mb-1">
                        {language === 'ar' ? `الخطوة ${index + 1}` : `Step ${index + 1}`}
                      </span>
                      <h4 className="font-medium text-sm mb-1">{step.title}</h4>
                      <p className="text-xs text-muted-foreground">{step.description}</p>
                    </div>
                    
                    {/* Connecting line */}
                    {index < orgSteps.length - 1 && (
                      <div className={`hidden md:block absolute top-1/2 -right-2 w-4 h-0.5 transition-colors ${
                        isPlaying && currentStep > index + 4 ? 'bg-accent' : 'bg-border'
                      }`} />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Replay Button */}
            {isPlaying && currentStep >= 7 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center mt-8"
              >
                <Button variant="outline" onClick={handlePlay}>
                  <Play className="w-4 h-4 mx-2" />
                  {language === 'ar' ? 'إعادة المشاهدة' : 'Replay'}
                </Button>
              </motion.div>
            )}

          </CardContent>
        </Card>
      </div>
    </section>
  );
}
