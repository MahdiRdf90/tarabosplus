import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Target, Users, Award, Globe2, 
  GraduationCap, Heart, Rocket, Star
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import AnimatedSection from "@/components/shared/AnimatedSection";
import HeroSection from "@/components/shared/HeroSection";
import { useNavigate } from "react-router-dom";
import aboutHeroImage from "@/assets/about-hero.png";

export default function About() {
  const { language } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = language === 'ar' ? "من نحن - تربص بلس" : "About Us - Taraboss Plus";
  }, [language]);

  const teamMembers = [
    {
      name: language === 'ar' ? 'دغبوج آيات' : 'Daghboudj Ayat',
      role: language === 'ar' ? 'المؤسس والرئيس التنفيذي' : 'Founder & CEO',
      icon: Rocket
    },
    {
      name: language === 'ar' ? 'ذبيح هشام' : 'Dbih Hicham',
      role: language === 'ar' ? 'المسؤول القانوني والأكاديمي' : 'Legal & Academic Officer',
      icon: Award
    },
    {
      name: language === 'ar' ? 'دغبوج محمد شرف الدين' : 'Daghboudj Mohamed Charif Eddine',
      role: language === 'ar' ? 'المسؤول التقني' : 'Technical Officer',
      icon: GraduationCap
    }
  ];

  const values = [
    {
      icon: Target,
      title: language === 'ar' ? 'مهمتنا' : 'Our Mission',
      description: language === 'ar' 
        ? 'تمكين الطلبة والخريجين من تحويل المعرفة الأكاديمية إلى خبرة ميدانية حقيقية، عبر ربطهم بفرص تربص موثوقة، وتوفير مرافقة مهنية ذكية وتكوين مستمر، لنقلهم من حاملي شهادات إلى أصحاب خبرة، وبناء مسار مهني واضح ومستدام يقودهم إلى فرص مهنية حقيقية.'
        : 'Empowering students and graduates to transform academic knowledge into real field experience, by connecting them with reliable internship opportunities, providing smart career guidance and continuous training, transforming them from degree holders to experienced professionals, and building a clear and sustainable career path leading to real career opportunities.'
    },
    {
      icon: Globe2,
      title: language === 'ar' ? 'رؤيتنا' : 'Our Vision',
      description: language === 'ar'
        ? 'أن نصبح المنصة الرائدة في الجزائر لفرص التربص الميداني، التوجيه، والمرافقة المهنية، مع تغطية شاملة لجميع الولايات الـ58.'
        : 'To become the leading platform in Algeria for field internship opportunities, guidance, and career support, with comprehensive coverage across all 58 wilayas.'
    },
    {
      icon: Award,
      title: language === 'ar' ? 'قيمنا' : 'Our Values',
      description: language === 'ar'
        ? 'الجودة، الشفافية، الابتكار، والالتزام بتطوير الكفاءات الوطنية'
        : 'Quality, transparency, innovation, and commitment to developing national competencies'
    }
  ];

  const stats = [
    { value: '58', label: language === 'ar' ? 'ولاية' : 'Wilayas' },
    { value: '10K+', label: language === 'ar' ? 'طالب' : 'Students' },
    { value: '500+', label: language === 'ar' ? 'مؤسسة' : 'Organizations' },
    { value: '98%', label: language === 'ar' ? 'نسبة الرضا' : 'Satisfaction' }
  ];

  const storyContent = language === 'ar' ? {
    intro: 'تربص بلس لم تبدأ كفكرة تقنية، بل بدأت من مشكلة حقيقية وواقع معاش..',
    paragraphs: [
      'في سنة التخرج، لم يكن القلق الذي يراودنا مرتبطًا بالشهادة، بل بالسؤال الذي يواجه آلاف الطلبة بعد التخرج: كيف أبني مستقبلي المهني دون خبرة ميدانية؟',
      'وكان الشعور والجواب واضحًا في كل مرة: المعرفة وحدها لا تكفي، وسوق العمل يطلب خبرة لا تُدرَّس في القاعات.',
      'عندها أدركنا أن الحل لا يبدأ بالتوظيف، بل باكتساب الخبرة أولًا، وأن التربص الميداني هو الجسر الحقيقي بين ما يُدرَّس نظريًا وما يُمارَس فعليًا.',
      'لكن المشكلة كانت أوضح من الحل: فرص التربص قليلة، غير منظمة، وصعبة الوصول، والطالب يُترك ليبحث بمفرده دون توجيه أو مرافقة.',
      'من هنا وُلدت فكرة تربص بلس.',
      'كمنصة رقمية: تربط الطلبة والخريجين بفرص تربص حقيقية، ترافقهم في التكوين والتوجيه وبناء المسار المهني وتمنحهم فرصة إثبات أنفسهم في الميدان قبل البحث عن وظيفة.',
      'بعد التخرج، خضت تجربة تربص ميداني حقيقية. تعلّمت، تطورت، وأثبتُّ نفسي داخل المؤسسة المستقبِلة. وفي أقل من شهر، لم أعد متربصة… بل موظفة في نفس المكان.',
      'تلك التجربة لم تغيّر مساري المهني فقط، بل أكدت قناعتي بأن: الخبرة الميدانية ليست خيارًا بل ضرورة وأن الفرصة الصحيحة في الوقت الصحيح قادرة على تغيير المستقبل.',
    ],
    closing: '"تربص بلس" تجربة واقعية تحوّلت إلى حل، ولأننا كنا مكانك يومًا، بنينا لك الحل حتى لا تكون وحدك اليوم.'
  } : {
    intro: 'Taraboss Plus did not start as a technical idea, but from a real problem and lived reality..',
    paragraphs: [
      'In our graduation year, our anxiety was not about the degree, but about the question that thousands of students face after graduation: How do I build my career without field experience?',
      'The feeling and answer were clear every time: Knowledge alone is not enough, and the job market demands experience that is not taught in classrooms.',
      'Then we realized that the solution does not start with employment, but with gaining experience first, and that field internship is the real bridge between what is taught theoretically and what is practiced in reality.',
      'But the problem was clearer than the solution: internship opportunities are few, unorganized, and hard to access, and the student is left to search alone without guidance or support.',
      'From here, the idea of Taraboss Plus was born.',
      'As a digital platform: connecting students and graduates with real internship opportunities, accompanying them in training, guidance and career path building, and giving them the opportunity to prove themselves in the field before looking for a job.',
      'After graduation, I went through a real field internship experience. I learned, developed, and proved myself within the host organization. In less than a month, I was no longer an intern... but an employee in the same place.',
      'That experience did not just change my career path, but confirmed my conviction that: field experience is not an option but a necessity, and the right opportunity at the right time can change the future.',
    ],
    closing: '"Taraboss Plus" is a real experience that turned into a solution, and because we were in your place once, we built the solution for you so you are not alone today.'
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-6 pb-8">
        <HeroSection
          image={aboutHeroImage}
          title={language === 'ar' ? 'من نحن' : 'About Us'}
          subtitle={language === 'ar'
            ? 'تربص بلس منصة رقمية جزائرية متخصصة في ربط الطلاب والخريجين بفرص التربص والتكوين المهني. نسعى لسد الفجوة بين التعليم الأكاديمي وسوق العمل.'
            : 'Taraboss Plus is an Algerian digital platform specialized in connecting students and graduates with internship and vocational training opportunities. We strive to bridge the gap between academic education and the job market.'}
          height="md"
        />
      </section>

      <section className="container mx-auto px-4 pb-12">
        {/* Stats */}
        <AnimatedSection animation="fade-up" delay={0.1} className="mb-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <Card key={index} className="text-center border-primary/20">
                <CardContent className="pt-6">
                  <p className="text-3xl font-bold text-primary">{stat.value}</p>
                  <p className="text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </AnimatedSection>

        {/* Story Section */}
        <AnimatedSection animation="fade-up" delay={0.15} className="mb-12">
          <Card className="overflow-hidden">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-full flex-shrink-0">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-4">
                    {language === 'ar' ? 'قصتنا' : 'Our Story'}
                  </h2>
                  <div className="prose prose-lg max-w-none text-muted-foreground space-y-4">
                    <p className="font-semibold text-foreground">{storyContent.intro}</p>
                    {storyContent.paragraphs.map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                    <p className="font-semibold text-primary mt-6 text-lg italic">
                      {storyContent.closing}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Mission, Vision, Values */}
        <AnimatedSection animation="fade-up" delay={0.2} className="mb-12">
          <div className="grid md:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <Card key={index} className="text-center border-primary/20 hover:shadow-elegant transition-shadow">
                <CardContent className="pt-8 pb-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                    <value.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </AnimatedSection>

        {/* Team Section */}
        <AnimatedSection animation="fade-up" delay={0.25} className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">
            {language === 'ar' ? 'فريق العمل' : 'Our Team'}
          </h2>
          <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {teamMembers.map((member, index) => (
              <Card key={index} className="text-center hover:shadow-elegant transition-shadow">
                <CardContent className="pt-6">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <member.icon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="font-bold text-lg">{member.name}</h3>
                  <p className="text-sm text-muted-foreground">{member.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </AnimatedSection>

        {/* Features Highlight */}
        <AnimatedSection animation="fade-up" delay={0.3} className="mb-12">
          <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
            <CardContent className="p-6 md:p-8">
              <h2 className="text-2xl font-bold text-center mb-6">
                {language === 'ar' ? 'ما يميزنا' : 'What Sets Us Apart'}
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { icon: Star, text: language === 'ar' ? 'مطابقة ذكية بنسبة 98%' : '98% Smart Matching' },
                  { icon: Users, text: language === 'ar' ? 'شبكة واسعة من المؤسسات' : 'Wide Network of Organizations' },
                  { icon: Award, text: language === 'ar' ? 'نظام نقاط ومكافآت' : 'Points & Rewards System' },
                  { icon: GraduationCap, text: language === 'ar' ? 'دورات تكوينية متنوعة' : 'Diverse Training Courses' }
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-background/50 rounded-lg">
                    <feature.icon className="w-5 h-5 text-primary flex-shrink-0" />
                    <span>{feature.text}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* CTA */}
        <AnimatedSection animation="fade-up" delay={0.35}>
          <Card className="text-center bg-gradient-brand text-primary-foreground">
            <CardContent className="py-12">
              <h2 className="text-2xl font-bold mb-4">
                {language === 'ar' 
                  ? 'انضم إلينا اليوم وابدأ رحلتك المهنية!'
                  : 'Join us today and start your career journey!'}
              </h2>
              <div className="flex gap-4 justify-center flex-wrap">
                <Button 
                  variant="secondary" 
                  size="lg"
                  onClick={() => navigate('/auth')}
                >
                  {language === 'ar' ? 'إنشاء حساب' : 'Create Account'}
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => navigate('/opportunities')}
                  className="bg-transparent border-white text-white hover:bg-white/10"
                >
                  {language === 'ar' ? 'تصفح الفرص' : 'Browse Opportunities'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      </section>
    </div>
  );
}
