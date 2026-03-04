import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Clock, Users, Award, Trophy, BookOpen, CreditCard, Star } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import HeroSection from "@/components/shared/HeroSection";
import AnimatedSection from "@/components/shared/AnimatedSection";
import PaymentModal from "@/components/payment/PaymentModal";
import coursesHero from "@/assets/courses-section.png";

export default function Courses() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [paymentModal, setPaymentModal] = useState<{ open: boolean; course: { id: string; title: string; price: string; isPoints?: boolean } | null }>({
    open: false,
    course: null
  });
  
  useEffect(() => { 
    document.title = language === 'ar' ? "الدورات التكوينية" : "Training Courses"; 
  }, [language]);

  const freeCourses = [
    { id: 'free-1', title: language === 'ar' ? 'الإحصاء التطبيقي وتحليل البيانات' : 'Applied Statistics & Data Analysis', points: '150', duration: language === 'ar' ? '4 أسابيع - 3 حصص أسبوعيًا' : '4 weeks - 3 sessions/week', maxTrainees: '15', cert: language === 'ar' ? 'شهادة إتمام + 50 نقطة إضافية' : 'Certificate + 50 bonus points', desc: language === 'ar' ? 'تعلم أساسيات الإحصاء وتحليل البيانات باستخدام Excel وSPSS' : 'Learn statistics and data analysis basics using Excel and SPSS' },
    { id: 'free-2', title: language === 'ar' ? 'مهارات Excel للمحاسبين' : 'Excel Skills for Accountants', points: '100', duration: language === 'ar' ? '10 أيام - حصة يومية' : '10 days - Daily sessions', maxTrainees: '20', cert: language === 'ar' ? 'شهادة تطبيقية + 30 نقطة' : 'Practical certificate + 30 points', desc: language === 'ar' ? 'إتقان Excel المتقدم للمحاسبة والتحليل المالي' : 'Master advanced Excel for accounting and financial analysis' },
  ];

  const paidCourses = [
    { id: 'paid-1', title: language === 'ar' ? 'مربية ومسيرة روضة' : 'Preschool Teacher & Manager', price: '800', rating: '4.8', duration: language === 'ar' ? '3 أيام مكثفة' : '3 intensive days', maxTrainees: '12', cert: language === 'ar' ? 'شهادة معتمدة + كتيب التدريب' : 'Certified + Training booklet', desc: language === 'ar' ? 'أساسيات التربية المبكرة وإدارة الروضة بطرق حديثة' : 'Early education basics and modern preschool management' },
    { id: 'paid-2', title: language === 'ar' ? 'التسويق عبر وسائل التواصل' : 'Social Media Marketing', price: '1200', rating: '4.9', duration: language === 'ar' ? '2 أسابيع - نهاية الأسبوع' : '2 weeks - Weekends', maxTrainees: '25', cert: language === 'ar' ? 'شهادة احترافية + مشروع تطبيقي' : 'Professional certificate + Project', desc: language === 'ar' ? 'استراتيجيات التسويق الرقمي وإدارة المحتوى على المنصات' : 'Digital marketing strategies and platform content management' },
    { id: 'paid-3', title: language === 'ar' ? 'مهارات التصميم الجرافيكي' : 'Graphic Design Skills', price: '1500', rating: '4.7', duration: language === 'ar' ? '6 أسابيع - مسائي' : '6 weeks - Evening', maxTrainees: '18', cert: language === 'ar' ? 'شهادة تطبيقية + ملف أعمال' : 'Practical certificate + Portfolio', desc: language === 'ar' ? 'تعلم Photoshop وIllustrator لإنشاء تصاميم احترافية' : 'Learn Photoshop & Illustrator for professional designs' },
    { id: 'paid-4', title: language === 'ar' ? 'إدارة المخازن والمبيعات' : 'Warehouse & Sales Management', price: '900', rating: '4.6', duration: language === 'ar' ? '5 أيام مكثفة' : '5 intensive days', maxTrainees: '15', cert: language === 'ar' ? 'شهادة عملية + نماذج جاهزة' : 'Practical certificate + Templates', desc: language === 'ar' ? 'أساسيات إدارة المخزون وتقنيات البيع الحديثة' : 'Inventory management basics and modern sales techniques' },
    { id: 'paid-5', title: language === 'ar' ? 'البرمجة للمبتدئين' : 'Programming for Beginners', price: '2000', rating: '4.9', duration: language === 'ar' ? '8 أسابيع - مسائي' : '8 weeks - Evening', maxTrainees: '12', cert: language === 'ar' ? 'شهادة برمجة + مشروع تطبيقي' : 'Programming certificate + Project', desc: language === 'ar' ? 'تعلم أساسيات البرمجة بـ Python وبناء تطبيقات بسيطة' : 'Learn Python basics and build simple applications' },
    { id: 'paid-6', title: language === 'ar' ? 'إدارة الموارد البشرية' : 'Human Resources Management', price: '1100', rating: '4.5', duration: language === 'ar' ? '4 أسابيع - نهاية الأسبوع' : '4 weeks - Weekends', maxTrainees: '20', cert: language === 'ar' ? 'شهادة HR + قوالب عمل' : 'HR certificate + Work templates', desc: language === 'ar' ? 'أساسيات إدارة الموارد البشرية واختيار الموظفين' : 'HR management basics and employee selection' },
  ];
  
  return (
    <section className="container mx-auto pt-6 px-4">
      {/* Hero Section with Parallax */}
      <HeroSection
        image={coursesHero}
        title={language === 'ar' ? 'الدورات التكوينية' : 'Training Courses'}
        subtitle={language === 'ar' 
          ? 'دورات قصيرة وطويلة مع نظام نقاط — مجانية ومدفوعة بأسعار رمزية.' 
          : 'Short and long courses with a points system — free and paid at symbolic prices.'}
        ctaText={language === 'ar' ? 'عرض دوراتي' : 'View My Courses'}
        onCtaClick={() => navigate('/my-courses')}
        height="md"
        overlay="gradient"
      />
      
      {/* Free Courses */}
      <AnimatedSection animation="fade-up" delay={0.1} className="mt-10 mb-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Trophy className="text-primary" />
          {language === 'ar' ? 'دورات مجانية (باستخدام النقاط)' : 'Free Courses (Using Points)'}
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {freeCourses.map((course, index) => (
            <AnimatedSection key={course.id} animation="slide-left" delay={0.15 + index * 0.1}>
              <Card className="border-primary/20 h-full">
                <CardHeader>
                  <CardTitle className="text-base">{course.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      {language === 'ar' ? 'مجانية' : 'Free'}
                    </Badge>
                    <Badge variant="outline">{course.points} {language === 'ar' ? 'نقطة' : 'Points'}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-primary" />
                      <span>{course.maxTrainees} {language === 'ar' ? 'متدرب كحد أقصى' : 'Max trainees'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Award className="w-4 h-4 text-primary" />
                      <span>{course.cert}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{course.desc}</p>
                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1">
                          {language === 'ar' ? 'التفاصيل' : 'Details'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{course.title}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <p className="text-muted-foreground">{course.desc}</p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'المدة:' : 'Duration:'}</span>
                              <p className="text-muted-foreground">{course.duration}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'الحد الأقصى:' : 'Max Trainees:'}</span>
                              <p className="text-muted-foreground">{course.maxTrainees}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'الشهادة:' : 'Certificate:'}</span>
                              <p className="text-muted-foreground">{course.cert}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'النقاط المطلوبة:' : 'Points Required:'}</span>
                              <p className="text-muted-foreground">{course.points}</p>
                            </div>
                          </div>
                          <Button 
                            className="w-full"
                            onClick={() => setPaymentModal({ 
                              open: true, 
                              course: { id: course.id, title: course.title, price: `${course.points} ${language === 'ar' ? 'نقطة' : 'Points'}`, isPoints: true } 
                            })}
                          >
                            <Trophy className="w-4 h-4 mx-1" />
                            {language === 'ar' ? 'سجل بنقاطك' : 'Register with Points'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button 
                      variant="hero" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => setPaymentModal({ 
                        open: true, 
                        course: { id: course.id, title: course.title, price: `${course.points} ${language === 'ar' ? 'نقطة' : 'Points'}`, isPoints: true } 
                      })}
                    >
                      <Trophy className="w-4 h-4 mx-1" />
                      {language === 'ar' ? 'سجل بنقاطك' : 'Register'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          ))}
        </div>
      </AnimatedSection>

      {/* Paid Courses */}
      <AnimatedSection animation="fade-up" delay={0.2} className="mb-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <BookOpen className="text-primary" />
          {language === 'ar' ? 'دورات مدفوعة بأسعار رمزية' : 'Paid Courses at Symbolic Prices'}
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paidCourses.map((course, index) => (
            <AnimatedSection key={course.id} animation="scale" delay={0.25 + index * 0.05}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">{course.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">{language === 'ar' ? 'مدفوعة' : 'Paid'}</Badge>
                    <Badge variant="outline">{course.price} {language === 'ar' ? 'دج' : 'DZD'}</Badge>
                    <Badge variant="secondary">
                      <Star className="w-3 h-3 mx-0.5" />
                      {course.rating}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-primary" />
                      <span>{course.maxTrainees} {language === 'ar' ? 'متدرب كحد أقصى' : 'Max trainees'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Award className="w-4 h-4 text-primary" />
                      <span>{course.cert}</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{course.desc}</p>
                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1">
                          {language === 'ar' ? 'التفاصيل' : 'Details'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{course.title}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <p className="text-muted-foreground">{course.desc}</p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'المدة:' : 'Duration:'}</span>
                              <p className="text-muted-foreground">{course.duration}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'الحد الأقصى:' : 'Max Trainees:'}</span>
                              <p className="text-muted-foreground">{course.maxTrainees}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'الشهادة:' : 'Certificate:'}</span>
                              <p className="text-muted-foreground">{course.cert}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'السعر:' : 'Price:'}</span>
                              <p className="text-muted-foreground">{course.price} {language === 'ar' ? 'دج' : 'DZD'}</p>
                            </div>
                          </div>
                          <Button 
                            className="w-full"
                            onClick={() => setPaymentModal({ 
                              open: true, 
                              course: { id: course.id, title: course.title, price: `${course.price} ${language === 'ar' ? 'دج' : 'DZD'}` } 
                            })}
                          >
                            <CreditCard className="w-4 h-4 mx-1" />
                            {language === 'ar' ? 'ادفع واحجز مقعدك' : 'Pay & Reserve'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => setPaymentModal({ 
                        open: true, 
                        course: { id: course.id, title: course.title, price: `${course.price} ${language === 'ar' ? 'دج' : 'DZD'}` } 
                      })}
                    >
                      <CreditCard className="w-4 h-4 mx-1" />
                      {language === 'ar' ? 'ادفع واحجز' : 'Pay & Book'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          ))}
        </div>
      </AnimatedSection>

      {/* My Courses Button */}
      <AnimatedSection animation="fade-up" delay={0.4} className="mb-8">
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="text-lg font-bold">
                  {language === 'ar' ? 'عرض دوراتي المسجلة' : 'View My Enrolled Courses'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language === 'ar' 
                    ? 'تابع تقدمك وحمّل الفواتير والشهادات' 
                    : 'Track your progress and download invoices & certificates'}
                </p>
              </div>
              <Button onClick={() => navigate('/my-courses')}>
                <BookOpen className="w-4 h-4 mx-1" />
                {language === 'ar' ? 'دوراتي' : 'My Courses'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Contact Section */}
      <AnimatedSection animation="fade-up" delay={0.5} className="mt-12 text-center pb-8">
        <Button variant="outline" size="lg">
          {language === 'ar' ? 'راسلنا للتسجيل الجماعي' : 'Contact for Group Registration'}
        </Button>
      </AnimatedSection>

      {/* Payment Modal */}
      {paymentModal.course && (
        <PaymentModal
          open={paymentModal.open}
          onClose={() => setPaymentModal({ open: false, course: null })}
          courseId={paymentModal.course.id}
          courseTitle={paymentModal.course.title}
          price={paymentModal.course.price}
          onSuccess={() => navigate('/my-courses')}
        />
      )}
    </section>
  );
}
