import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Video, BookOpen, Star, MapPin, Clock, ArrowLeft, ArrowRight, Briefcase, UserCheck, FileEdit, CreditCard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import HeroSection from "@/components/shared/HeroSection";
import AnimatedSection from "@/components/shared/AnimatedSection";
import PaymentModal from "@/components/payment/PaymentModal";
import guidanceHero from "@/assets/guidance-section.png";

// Article Data
const articlesData = {
  internship: {
    ar: {
      title: "كيف تستفيد من التربص الميداني بأقصى حد؟",
      summary: "ركّز على الأهداف، اطلب تغذية راجعة أسبوعية، وسجّل ما تعلمته يوميًا.",
      intro: "يُعدّ التربص الميداني تجربة محورية في المسار الأكاديمي والمهني للطالب، حيث يمثّل الجسر الذي يربط بين الدراسة النظرية والتطبيق العملي. غير أنّ القيمة الحقيقية لهذه التجربة لا تتحقق بمجرد الالتحاق بالمؤسسة، بل بمدى وعي الطالب بأهميتها، وحرصه على استثمارها بأقصى ما يمكن.",
      sections: [
        { title: "الإعداد المسبق", content: ["فهم أهداف التربص: قبل البداية، على الطالب أن يطّلع على أهداف المؤسسة، طبيعة عملها، والمهام المحتملة.", "تحديد أهداف شخصية: مثل تعلّم مهارة تقنية معينة، تحسين مهارة التواصل، أو التعرف على بيئة العمل.", "مراجعة المعارف النظرية: تقوية الجانب الأكاديمي يساعد على سرعة الفهم وربط المعلومات بالتطبيق."] },
        { title: "بناء علاقات مهنية", content: ["الانفتاح على الزملاء والمشرفين: الحوار معهم يكسب الطالب خبرة إضافية خارج الإطار الرسمي.", "العمل بروح الفريق: المشاركة الفعالة تترك انطباعًا إيجابيًا وتعزز فرص توصية مستقبلية.", "طلب التغذية الراجعة: سؤال المسؤولين عن تقييم أدائك يساعدك على التطور المستمر."] },
        { title: "التعلم بالممارسة والملاحظة", content: ["التجريب العملي: لا تكتفِ بالمشاهدة، بل اطلب المشاركة في المهام المختلفة.", "تدوين الملاحظات: كتابة يوميات قصيرة عن ما تعلمته يوميًا يساعد على تثبيت المعرفة.", "طرح الأسئلة: الاستفسار عن التفاصيل يوضح لك الصورة ويظهر اهتمامك."] },
        { title: "تطوير المهارات الشخصية والمهنية", content: ["الانضباط والالتزام: احترام المواعيد والقوانين يعطي صورة احترافية عنك.", "إدارة الوقت: تنظيم المهام بين الدراسة والتربص يزيد من الإنتاجية.", "تعزيز مهارات التواصل: تعلم كيفية كتابة بريد رسمي، التحدث في الاجتماعات، والتعامل مع العملاء."] },
        { title: "التفكير في المستقبل المهني", content: ["ربط التجربة بتخصصك: حاول أن ترى كيف تخدمك المهام التي تؤديها في مستقبلك العملي.", "اكتشاف اهتماماتك: قد تكتشف ميولاً جديدة أو مجالات لم تفكر فيها سابقًا.", "الاستفادة من التوصيات: الحصول على شهادة أو توصية من المشرف يفتح أبوابًا مهنية لاحقًا."] },
        { title: "التقييم بعد التربص", content: ["تحليل ما تعلمته: ما هي المهارات التي اكتسبتها؟ وأيها تحتاج إلى تطوير؟", "تحديد نقاط القوة والضعف: خطوة أساسية لتحسين الأداء في المستقبل.", "كتابة تقرير شامل: يوثق التجربة ويكون مرجعًا عند التقدم للوظائف."] }
      ]
    },
    en: {
      title: "How to Get the Most Out of Your Field Internship?",
      summary: "Focus on goals, request weekly feedback, and document what you learn daily.",
      intro: "Field internship is a pivotal experience in a student's academic and professional journey, representing the bridge that connects theoretical study with practical application.",
      sections: [
        { title: "Preparation", content: ["Understand the internship goals: Before starting, the student should learn about the organization's objectives.", "Set personal goals: Such as learning a specific technical skill or improving communication.", "Review theoretical knowledge: Strengthening the academic side helps with quick understanding."] },
        { title: "Building Professional Relationships", content: ["Be open with colleagues and supervisors.", "Work with team spirit.", "Request feedback regularly."] },
        { title: "Learning Through Practice", content: ["Practical experimentation: Don't just watch, participate.", "Take notes daily.", "Ask questions to show interest."] },
        { title: "Developing Skills", content: ["Discipline and commitment.", "Time management.", "Enhance communication skills."] },
        { title: "Future Career Thinking", content: ["Connect the experience to your specialty.", "Discover your interests.", "Benefit from recommendations."] },
        { title: "Post-Internship Evaluation", content: ["Analyze what you learned.", "Identify strengths and weaknesses.", "Write a comprehensive report."] }
      ]
    }
  },
  resume: {
    ar: {
      title: "كيفية كتابة سيرة ذاتية ناجحة",
      summary: "تعلم أساسيات كتابة سيرة ذاتية احترافية تجذب انتباه أصحاب العمل.",
      intro: "السيرة الذاتية هي بطاقة تعريفك المهنية، وهي أول ما يراه صاحب العمل عنك. لذلك، يجب أن تكون مكتوبة بعناية واحترافية لتعكس مؤهلاتك وخبراتك بأفضل صورة ممكنة.",
      sections: [
        { title: "المعلومات الشخصية", content: ["الاسم الكامل: اكتبه بخط واضح وكبير في أعلى الصفحة.", "معلومات الاتصال: رقم الهاتف، البريد الإلكتروني المهني، المدينة.", "الصورة الشخصية: اختيارية، لكن إذا أضفتها يجب أن تكون رسمية واحترافية.", "روابط مهنية: LinkedIn أو موقع شخصي إن وُجد."] },
        { title: "الملخص المهني", content: ["اكتب فقرة قصيرة (3-4 أسطر) تلخص خبراتك ومهاراتك الأساسية.", "ركز على ما يميزك عن غيرك من المتقدمين.", "استخدم كلمات قوية مثل: 'متخصص في'، 'خبرة في'، 'قادر على'.", "اجعله مخصصًا للوظيفة التي تتقدم لها."] },
        { title: "المؤهلات العلمية", content: ["رتب شهاداتك من الأحدث إلى الأقدم.", "اذكر اسم الشهادة، المؤسسة التعليمية، سنة التخرج.", "أضف المعدل إذا كان مميزًا.", "اذكر أي دورات تدريبية أو شهادات إضافية ذات صلة."] },
        { title: "الخبرات العملية", content: ["رتب الخبرات من الأحدث إلى الأقدم.", "لكل وظيفة اذكر: المسمى الوظيفي، اسم الشركة، الفترة الزمنية.", "استخدم نقاطًا لوصف المهام والإنجازات.", "ركز على الإنجازات القابلة للقياس (مثل: زيادة المبيعات بنسبة 20%)."] },
        { title: "المهارات", content: ["قسم المهارات إلى: تقنية، لغوية، شخصية.", "اذكر مستوى إتقانك لكل مهارة.", "ركز على المهارات المطلوبة في الوظيفة.", "لا تبالغ في ذكر مهارات لا تملكها."] },
        { title: "نصائح عامة للتنسيق", content: ["استخدم خطًا واضحًا وحجمًا مناسبًا (11-12).", "اجعل السيرة الذاتية صفحة أو صفحتين كحد أقصى.", "استخدم تنسيقًا موحدًا للعناوين والنقاط.", "راجع الأخطاء الإملائية والنحوية بدقة.", "احفظها بصيغة PDF للحفاظ على التنسيق."] }
      ]
    },
    en: {
      title: "How to Write a Successful Resume",
      summary: "Learn the basics of writing a professional resume that attracts employers.",
      intro: "Your resume is your professional identity card, and it's the first thing an employer sees about you. Therefore, it must be written carefully and professionally to reflect your qualifications and experiences in the best possible way.",
      sections: [
        { title: "Personal Information", content: ["Full name: Write it clearly at the top.", "Contact information: Phone, professional email, city.", "Photo: Optional, but if added, it should be professional.", "Professional links: LinkedIn or personal website if available."] },
        { title: "Professional Summary", content: ["Write a short paragraph (3-4 lines) summarizing your experience.", "Focus on what distinguishes you from other candidates.", "Use strong words like: 'specialized in', 'experienced in', 'capable of'.", "Customize it for the job you're applying for."] },
        { title: "Educational Qualifications", content: ["List your degrees from newest to oldest.", "Mention the degree name, institution, graduation year.", "Add GPA if notable.", "Mention relevant training courses or certifications."] },
        { title: "Work Experience", content: ["List experiences from newest to oldest.", "For each job: job title, company name, period.", "Use bullet points for tasks and achievements.", "Focus on measurable achievements (e.g., increased sales by 20%)."] },
        { title: "Skills", content: ["Divide skills into: technical, language, personal.", "Mention your proficiency level.", "Focus on skills required for the job.", "Don't exaggerate skills you don't have."] },
        { title: "Formatting Tips", content: ["Use a clear font and appropriate size (11-12).", "Keep resume to 1-2 pages maximum.", "Use consistent formatting.", "Check spelling and grammar carefully.", "Save as PDF to preserve formatting."] }
      ]
    }
  },
  interview: {
    ar: {
      title: "نصائح لمقابلة عمل ناجحة",
      summary: "استعد جيدًا، كن واثقًا، واترك انطباعًا إيجابيًا لدى المُقابِل.",
      intro: "المقابلة الشخصية هي فرصتك لإثبات أنك المرشح المناسب للوظيفة. التحضير الجيد والثقة بالنفس هما مفتاح النجاح في أي مقابلة عمل.",
      sections: [
        { title: "التحضير قبل المقابلة", content: ["ابحث عن الشركة: تعرف على نشاطها، قيمها، ومنتجاتها أو خدماتها.", "اقرأ الوصف الوظيفي بعناية وحدد كيف تتوافق مهاراتك مع المتطلبات.", "جهز نسخًا من سيرتك الذاتية وأي شهادات أو وثائق داعمة.", "تدرب على الإجابة عن الأسئلة الشائعة مع صديق أو أمام المرآة."] },
        { title: "المظهر والانطباع الأول", content: ["ارتدِ ملابس رسمية ومناسبة لثقافة الشركة.", "اهتم بنظافتك الشخصية وترتيب مظهرك.", "صل قبل الموعد بـ 10-15 دقيقة.", "أغلق هاتفك المحمول أو ضعه على الوضع الصامت.", "صافح بثقة وابتسم عند المقابلة."] },
        { title: "أثناء المقابلة", content: ["حافظ على التواصل البصري مع المُقابِل.", "اجلس بوضعية مستقيمة ومريحة.", "استمع جيدًا للأسئلة قبل الإجابة.", "تحدث بوضوح وهدوء، وتجنب الإجابات المختصرة جدًا.", "استخدم أمثلة من خبراتك لدعم إجاباتك."] },
        { title: "الأسئلة الشائعة وكيفية الإجابة", content: ["'حدثني عن نفسك': ركز على خبراتك المهنية ومهاراتك ذات الصلة.", "'لماذا تريد هذه الوظيفة؟': اربط بين أهدافك المهنية ورؤية الشركة.", "'ما هي نقاط قوتك؟': اذكر مهارات محددة مع أمثلة.", "'ما هي نقاط ضعفك؟': اذكر نقطة ضعف حقيقية وكيف تعمل على تحسينها.", "'أين ترى نفسك بعد 5 سنوات؟': أظهر طموحك مع الواقعية."] },
        { title: "الأسئلة التي يجب أن تطرحها", content: ["اسأل عن طبيعة العمل اليومي والمهام المتوقعة.", "استفسر عن فرص التطور والتدريب.", "اسأل عن ثقافة الشركة وبيئة العمل.", "استفسر عن الخطوات التالية في عملية التوظيف."] },
        { title: "بعد المقابلة", content: ["أرسل رسالة شكر للمُقابِل خلال 24 ساعة.", "أكد اهتمامك بالوظيفة.", "اذكر نقطة إيجابية من المقابلة.", "تابع بعد أسبوع إذا لم تتلقَ ردًا.", "قيّم أداءك وحدد نقاط التحسين للمقابلات القادمة."] }
      ]
    },
    en: {
      title: "Tips for a Successful Job Interview",
      summary: "Prepare well, be confident, and leave a positive impression on the interviewer.",
      intro: "The job interview is your chance to prove you are the right candidate. Good preparation and self-confidence are the keys to success in any interview.",
      sections: [
        { title: "Before the Interview", content: ["Research the company: Learn about its activities, values, and products.", "Read the job description carefully.", "Prepare copies of your resume and certificates.", "Practice answering common questions."] },
        { title: "Appearance and First Impression", content: ["Wear formal clothes appropriate for the company culture.", "Pay attention to personal hygiene.", "Arrive 10-15 minutes early.", "Turn off your phone.", "Shake hands confidently and smile."] },
        { title: "During the Interview", content: ["Maintain eye contact.", "Sit in a straight, comfortable position.", "Listen carefully before answering.", "Speak clearly and calmly.", "Use examples from your experience."] },
        { title: "Common Questions", content: ["'Tell me about yourself': Focus on relevant experience.", "'Why do you want this job?': Connect your goals with the company vision.", "'What are your strengths?': Give specific skills with examples.", "'What are your weaknesses?': Mention a real weakness and how you're improving.", "'Where do you see yourself in 5 years?': Show ambition with realism."] },
        { title: "Questions to Ask", content: ["Ask about daily work nature.", "Inquire about development opportunities.", "Ask about company culture.", "Ask about next steps in the hiring process."] },
        { title: "After the Interview", content: ["Send a thank you message within 24 hours.", "Confirm your interest in the position.", "Mention a positive point from the interview.", "Follow up after a week if no response.", "Evaluate your performance for future interviews."] }
      ]
    }
  }
};

// Reusable Article Dialog Component
function ArticleDialog({ article, language }: { 
  article: typeof articlesData.internship.ar; 
  language: string;
}) {
  return (
    <DialogContent className="max-w-3xl max-h-[85vh]">
      <DialogHeader>
        <DialogTitle className="text-2xl font-bold text-gradient">
          {article.title}
        </DialogTitle>
      </DialogHeader>
      <ScrollArea className="h-[65vh] pr-4">
        <div className="space-y-6">
          <p className="text-muted-foreground leading-relaxed text-base">
            {article.intro}
          </p>
          
          {article.sections.map((section, index) => (
            <div key={index} className="space-y-3">
              <h3 className="text-lg font-semibold text-primary flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm">
                  {index + 1}
                </span>
                {section.title}
              </h3>
              <ul className="space-y-2 pr-6">
                {section.content.map((item, itemIndex) => (
                  <li key={itemIndex} className="text-muted-foreground leading-relaxed flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-primary/50 mt-2 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          
          <div className="pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground text-center">
              {language === 'ar' 
                ? '📚 تربص بلس - نبدأ بك من حيث ينتهي الآخرون' 
                : '📚 Taraboss Plus - We start where others end'}
            </p>
          </div>
        </div>
      </ScrollArea>
    </DialogContent>
  );
}

export default function Guidance() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [openArticle, setOpenArticle] = useState<string | null>(null);
  const [paymentModal, setPaymentModal] = useState<{ open: boolean; course: { id: string; title: string; price: string } | null }>({
    open: false,
    course: null
  });
  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;
  
  const articles = [
    {
      id: 'internship',
      icon: BookOpen,
      data: language === 'ar' ? articlesData.internship.ar : articlesData.internship.en
    },
    {
      id: 'resume',
      icon: FileText,
      data: language === 'ar' ? articlesData.resume.ar : articlesData.resume.en
    },
    {
      id: 'interview',
      icon: UserCheck,
      data: language === 'ar' ? articlesData.interview.ar : articlesData.interview.en
    }
  ];
  
  useEffect(() => { 
    document.title = language === 'ar' ? "الإرشاد المهني" : "Career Guidance"; 
  }, [language]);
  
  return (
    <section className="container mx-auto pt-6 px-4">
      {/* Hero Section with Parallax */}
      <HeroSection
        image={guidanceHero}
        title={language === 'ar' ? 'الإرشاد المهني' : 'Career Guidance'}
        subtitle={language === 'ar' 
          ? 'مقالات، فيديوهات، ودورات قصيرة بأسعار رمزية لتوجيهك نحو النجاح المهني.' 
          : 'Articles, videos, and short courses at symbolic prices to guide you towards career success.'}
        ctaText={language === 'ar' ? 'ابدأ رحلتك المهنية' : 'Start Your Career Journey'}
        onCtaClick={() => {}}
        height="md"
        overlay="gradient"
      />
      
      {/* Professional Resume Service */}
      <AnimatedSection animation="fade-up" delay={0.1} className="mt-10 mb-8">
        <h2 className="text-xl font-bold mb-4">
          {language === 'ar' ? 'خدمات مميزة بأسعار رمزية' : 'Premium Services at Symbolic Prices'}
        </h2>
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="text-primary" />
              {language === 'ar' 
                ? 'سيرة مهنية احترافية قابلة للتعديل والتحميل' 
                : 'Professional Resume - Editable & Downloadable'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              {language === 'ar' 
                ? 'احصل على سيرة ذاتية احترافية مصممة خصيصًا لتخصصك مع إمكانية التعديل والتحميل بصيغة PDF' 
                : 'Get a professional resume designed specifically for your field with editing and PDF download capabilities'}
            </p>
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <Badge variant="secondary">{language === 'ar' ? 'قابلة للتعديل' : 'Editable'}</Badge>
              <Badge variant="secondary">{language === 'ar' ? 'PDF عالي الجودة' : 'High-Quality PDF'}</Badge>
              <Badge variant="outline">{language === 'ar' ? '500 دج فقط' : 'Only 500 DZD'}</Badge>
            </div>
            <Button variant="hero" onClick={() => navigate('/resume-builder')}>
              <FileEdit className="w-4 h-4 mx-1" />
              {language === 'ar' ? 'أنشئ سيرتك الآن' : 'Create Your Resume Now'}
            </Button>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Career Articles */}
      <AnimatedSection animation="fade-up" delay={0.2} className="mb-8">
        <h2 className="text-xl font-bold mb-4">
          {language === 'ar' ? 'مقالات ونصائح مهنية' : 'Career Articles & Tips'}
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, index) => (
            <AnimatedSection key={article.id} animation="scale" delay={0.25 + index * 0.1}>
              <Card className="h-full border-primary/20 hover:border-primary/40 transition-colors hover-scale">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <article.icon className="text-primary w-5 h-5" />
                    {article.data.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p className="mb-4 line-clamp-2">
                    {article.data.summary}
                  </p>
                  <Dialog open={openArticle === article.id} onOpenChange={(open) => setOpenArticle(open ? article.id : null)}>
                    <DialogTrigger asChild>
                      <Button variant="hero" size="sm">
                        {language === 'ar' ? 'اقرأ المقالة' : 'Read Article'}
                        <ArrowIcon className="w-4 h-4 mx-1" />
                      </Button>
                    </DialogTrigger>
                    <ArticleDialog 
                      article={article.data} 
                      language={language}
                    />
                  </Dialog>
                </CardContent>
              </Card>
            </AnimatedSection>
          ))}
        </div>
      </AnimatedSection>

      {/* Video Workshop */}
      <AnimatedSection animation="fade-up" delay={0.3} className="mb-8">
        <Card className="border-accent/20 bg-gradient-to-r from-accent/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="text-accent" />
              {language === 'ar' ? 'ورشة مهارات المقابلة الشخصية (فيديو)' : 'Interview Skills Workshop (Video)'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              {language === 'ar' 
                ? 'ورشـة تطبيقية مصورة مع أمثلة حقيقية وأسئلة شائعة وكيفية الإجابة عليها باحترافية.' 
                : 'A practical video workshop with real examples and common questions and how to answer them professionally.'}
            </p>
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <Badge variant="secondary">{language === 'ar' ? '45 دقيقة' : '45 minutes'}</Badge>
              <Badge variant="outline">{language === 'ar' ? 'مجاني' : 'Free'}</Badge>
            </div>
            <Button variant="hero">
              {language === 'ar' ? 'شاهد الورشة' : 'Watch Workshop'}
            </Button>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Courses from Centers */}
      <AnimatedSection animation="fade-up" delay={0.35} className="mb-8">
        <h2 className="text-xl font-bold mb-4">
          {language === 'ar' ? 'دورات من مراكز وأكاديميات معتمدة' : 'Courses from Accredited Centers & Academies'}
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { id: 1, title: language === 'ar' ? 'دورة التسويق الرقمي' : 'Digital Marketing Course', location: language === 'ar' ? 'شركة XYZ - الجزائر العاصمة' : 'XYZ Company - Algiers', duration: language === 'ar' ? '4 أسابيع - دوام مسائي' : '4 weeks - Evening classes', cert: language === 'ar' ? 'شهادة معتمدة' : 'Certified', price: '15000 DZD', description: language === 'ar' ? 'تعلم استراتيجيات التسويق الرقمي وإدارة حملات السوشيال ميديا' : 'Learn digital marketing strategies and social media campaign management' },
            { id: 2, title: language === 'ar' ? 'دورة المحاسبة المتقدمة' : 'Advanced Accounting Course', location: language === 'ar' ? 'مكتب ABC - سطيف' : 'ABC Office - Setif', duration: language === 'ar' ? '6 أسابيع - نهاية الأسبوع' : '6 weeks - Weekends', cert: language === 'ar' ? 'تطبيق عملي' : 'Practical Application', price: '20000 DZD', description: language === 'ar' ? 'إتقان المحاسبة المتقدمة والتقارير المالية' : 'Master advanced accounting and financial reporting' },
            { id: 3, title: language === 'ar' ? 'برمجة تطبيقات الويب' : 'Web Application Development', location: language === 'ar' ? 'استوديو DevUp - وهران' : 'DevUp Studio - Oran', duration: language === 'ar' ? '8 أسابيع - بدوام كامل' : '8 weeks - Full-time', cert: language === 'ar' ? 'مشاريع حقيقية' : 'Real Projects', price: '35000 DZD', description: language === 'ar' ? 'تعلم بناء تطبيقات الويب الحديثة باستخدام React و Node.js' : 'Learn to build modern web applications using React and Node.js' },
            { id: 4, title: language === 'ar' ? 'إدارة العيادات الطبية' : 'Medical Clinic Management', location: language === 'ar' ? 'عيادة الدكتور محمد - تيزي وزو' : 'Dr. Mohamed Clinic - Tizi Ouzou', duration: language === 'ar' ? '3 أسابيع - صباحي' : '3 weeks - Morning', cert: language === 'ar' ? 'تدريب عملي' : 'Hands-on Training', price: '18000 DZD', description: language === 'ar' ? 'تعلم إدارة العيادات والمواعيد والسجلات الطبية' : 'Learn clinic management, appointments, and medical records' },
            { id: 5, title: language === 'ar' ? 'تربية الأطفال المبكرة' : 'Early Childhood Education', location: language === 'ar' ? 'أكاديمية البراعم - سطيف' : 'Al-Baraem Academy - Setif', duration: language === 'ar' ? '2 أسابيع - مكثف' : '2 weeks - Intensive', cert: language === 'ar' ? 'شهادة تربوية' : 'Educational Certificate', price: '12000 DZD', description: language === 'ar' ? 'أساليب التربية الحديثة للأطفال في مرحلة ما قبل المدرسة' : 'Modern early childhood education methods' },
            { id: 6, title: language === 'ar' ? 'التصوير الفوتوغرافي الاحترافي' : 'Professional Photography', location: language === 'ar' ? 'استوديو النور - قسنطينة' : 'Al-Noor Studio - Constantine', duration: language === 'ar' ? '5 أيام - ورشة مكثفة' : '5 days - Intensive Workshop', cert: language === 'ar' ? 'معدات احترافية' : 'Professional Equipment', price: '25000 DZD', description: language === 'ar' ? 'تعلم التصوير الاحترافي والتحرير باستخدام أحدث المعدات' : 'Learn professional photography and editing with latest equipment' },
          ].map((course, index) => (
            <AnimatedSection key={index} animation="scale" delay={0.4 + index * 0.05}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">{course.title}</CardTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{course.location}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{course.description}</p>
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm mb-3">
                    <Star className="w-4 h-4 text-primary" />
                    <span>{course.cert}</span>
                  </div>
                  <Badge variant="outline" className="mb-3">{course.price}</Badge>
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
                          <p className="text-muted-foreground">{course.description}</p>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'الموقع:' : 'Location:'}</span>
                              <p className="text-muted-foreground">{course.location}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'المدة:' : 'Duration:'}</span>
                              <p className="text-muted-foreground">{course.duration}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'الشهادة:' : 'Certificate:'}</span>
                              <p className="text-muted-foreground">{course.cert}</p>
                            </div>
                            <div>
                              <span className="font-medium">{language === 'ar' ? 'السعر:' : 'Price:'}</span>
                              <p className="text-muted-foreground">{course.price}</p>
                            </div>
                          </div>
                          <Button 
                            className="w-full" 
                            onClick={() => setPaymentModal({ 
                              open: true, 
                              course: { id: course.id.toString(), title: course.title, price: course.price } 
                            })}
                          >
                            <CreditCard className="w-4 h-4 mx-1" />
                            {language === 'ar' ? 'الدفع والتسجيل' : 'Pay & Register'}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button 
                      size="sm" 
                      className="flex-1" 
                      onClick={() => setPaymentModal({ 
                        open: true, 
                        course: { id: course.id.toString(), title: course.title, price: course.price } 
                      })}
                    >
                      <CreditCard className="w-4 h-4 mx-1" />
                      {language === 'ar' ? 'سجل الآن' : 'Register'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          ))}
        </div>
      </AnimatedSection>

      {/* Contact Button */}
      <AnimatedSection animation="fade-up" delay={0.5} className="mt-12 text-center pb-8">
        <Button variant="outline" size="lg">
          {language === 'ar' ? 'راسلنا الآن للاستفسار' : 'Contact Us for Inquiries'}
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
        />
      )}
    </section>
  );
}
