import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Brain, Sparkles, Target, 
  Fingerprint, Globe, Rocket, Shield, BarChart3, Users,
  Cpu, Network, Lightbulb, Timer
} from "lucide-react";
import aiMatchingImage from "@/assets/ai-matching.png";

export default function InnovativeFeatures() {
  const { language, t } = useLanguage();

  const aiFeatures = [
    {
      icon: <Brain className="w-10 h-10" />,
      title: { ar: "مطابقة ذكية بالذكاء الاصطناعي", en: "AI Smart Matching" },
      description: { 
        ar: "خوارزمية متطورة تحلل مهاراتك وتفضيلاتك لتوصيلك بالفرص المثالية بنسبة دقة 98%", 
        en: "Advanced algorithm analyzing your skills to connect you with ideal opportunities at 98% accuracy" 
      },
      badge: { ar: "دقة 98%", en: "98% accuracy" },
      gradient: "from-violet-500 to-purple-600"
    },
    {
      icon: <Target className="w-10 h-10" />,
      title: { ar: "توصيات مخصصة", en: "Personalized Recommendations" },
      description: { 
        ar: "نظام توصيات يتعلم من تفضيلاتك ويقترح الفرص الأنسب لمسارك المهني", 
        en: "Recommendation system learning from your preferences to suggest best career opportunities" 
      },
      badge: { ar: "تعلم آلي", en: "Machine Learning" },
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: <BarChart3 className="w-10 h-10" />,
      title: { ar: "تحليل المهارات التنبؤي", en: "Predictive Skills Analysis" },
      description: { 
        ar: "تحليل ذكي يتنبأ بالمهارات المطلوبة في سوق العمل ويوجهك للتطوير", 
        en: "Smart analysis predicting in-demand skills and guiding your development" 
      },
      badge: { ar: "تحليلات متقدمة", en: "Advanced Analytics" },
      gradient: "from-emerald-500 to-teal-500"
    },
    {
      icon: <Fingerprint className="w-10 h-10" />,
      title: { ar: "ملف شخصي ذكي", en: "Smart Profile" },
      description: { 
        ar: "إنشاء تلقائي لملفك المهني مع اقتراحات لتحسينه بناءً على تحليل السوق", 
        en: "Auto-generated professional profile with improvement suggestions based on market analysis" 
      },
      badge: { ar: "إنشاء تلقائي", en: "Auto-generated" },
      gradient: "from-pink-500 to-rose-500"
    }
  ];

  const startupFeatures = [
    {
      icon: <Rocket className="w-8 h-8" />,
      title: { ar: "أول منصة رقمية للتربص في الجزائر", en: "1st digital internship platform in Algeria" },
      description: { ar: "رائدة في رقمنة سوق التربصات", en: "Pioneer in digitizing the internship market" }
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: { ar: "تغطية 58 ولاية", en: "Coverage of 58 wilayas" },
      description: { ar: "وصول للمناطق الريفية والنائية", en: "Access to rural and remote areas" }
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: { ar: "شهادات رقمية موثقة", en: "Verified digital certificates" },
      description: { ar: "نظام تحقق بتقنية البلوكشين", en: "Blockchain verification system" }
    },
    {
      icon: <Timer className="w-8 h-8" />,
      title: { ar: "حجز فوري", en: "Instant booking" },
      description: { ar: "احجز تربصك في أقل من دقيقة", en: "Book your internship in under a minute" }
    },
    {
      icon: <Network className="w-8 h-8" />,
      title: { ar: "شبكة مؤسسات موثوقة", en: "Verified company network" },
      description: { ar: "مؤسسات معتمدة ومقيمة", en: "Certified and rated companies" }
    }
  ];

  const stats = [
    { value: "98%", label: { ar: "دقة المطابقة", en: "matching accuracy" }, icon: <Cpu className="w-6 h-6" /> },
    { value: "500+", label: { ar: "فرصة تربص", en: "internship opportunities" }, icon: <Lightbulb className="w-6 h-6" /> },
    { value: "1000+", label: { ar: "متربص ناجح", en: "successful interns" }, icon: <Users className="w-6 h-6" /> },
    { value: "58", label: { ar: "ولاية مغطاة", en: "covered wilayas" }, icon: <Globe className="w-6 h-6" /> },
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-background via-primary/5 to-background overflow-hidden">
      <div className="container mx-auto">
        {/* AI Features Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 px-6 py-2 text-base border-primary/30">
            <Sparkles className="w-5 h-5 mx-2 text-primary" />
            {language === 'ar' ? 'تقنيات الذكاء الاصطناعي' : 'AI Technologies'}
          </Badge>
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            {language === 'ar' ? 'ذكاء اصطناعي يفهم احتياجاتك' : 'AI that understands your needs'}
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            {language === 'ar' ? 'نستخدم أحدث تقنيات الذكاء الاصطناعي لنوصلك بالفرصة المثالية' : 'We use cutting-edge AI to connect you with the ideal opportunity'}
          </p>
        </div>

        {/* AI Features Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {aiFeatures.map((feature, index) => (
            <Card 
              key={index}
              className="relative overflow-hidden border-0 bg-gradient-to-br from-card to-card/50 shadow-xl hover:shadow-2xl transition-all duration-500 group cursor-pointer"
            >
              <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${feature.gradient}`} />
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feature.gradient} opacity-10 rounded-full blur-3xl group-hover:opacity-20 transition-opacity`} />
              <CardContent className="p-8">
                <div className="flex items-start gap-6">
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg`}>
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-bold text-xl">{feature.title[language]}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {feature.badge[language]}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">{feature.description[language]}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Platform Features Section */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              {language === 'ar' ? 'لماذا نحن مختلفون؟' : 'Why are we different?'}
            </h2>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
            {startupFeatures.map((feature, index) => (
              <Card 
                key={index}
                className="relative overflow-hidden border-primary/10 hover:border-primary/30 transition-all hover:-translate-y-2 hover:shadow-xl bg-card/50 backdrop-blur group"
              >
                <CardContent className="p-6">
                  <div className="w-14 h-14 rounded-xl bg-gradient-brand flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="font-bold text-lg mb-2">{feature.title[language]}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description[language]}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-brand rounded-3xl opacity-10" />
          <div className="relative bg-card/80 backdrop-blur-sm rounded-3xl border border-primary/20 p-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center group">
                  <div className="flex justify-center mb-3">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      {stat.icon}
                    </div>
                  </div>
                  <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-muted-foreground">{stat.label[language]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
