import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Target, Clock, Shield, Sparkles, TrendingUp, Award } from "lucide-react";

export default function ValueProposition() {
  const { language } = useLanguage();

  const values = [
    {
      icon: Target,
      title: language === 'ar' ? 'توصيات دقيقة' : 'Precise Matching',
      description: language === 'ar' 
        ? 'نظام ذكي يطابق مهاراتك مع الفرص المناسبة بدقة 98%' 
        : 'Smart system matches your skills with opportunities at 98% accuracy',
      color: 'from-violet-500 to-purple-600'
    },
    {
      icon: Clock,
      title: language === 'ar' ? 'توفير الوقت' : 'Save Time',
      description: language === 'ar'
        ? 'لا مزيد من البحث العشوائي - نجلب لك الفرص مباشرة'
        : 'No more random searching - we bring opportunities to you',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Shield,
      title: language === 'ar' ? 'فرص موثوقة' : 'Verified Opportunities',
      description: language === 'ar'
        ? 'جميع المؤسسات مراجعة ومقيّمة من متربصين سابقين'
        : 'All organizations reviewed and rated by previous interns',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      icon: TrendingUp,
      title: language === 'ar' ? 'تطوير المهارات' : 'Skill Development',
      description: language === 'ar'
        ? 'دورات وإرشاد مهني لتعزيز فرصك في سوق العمل'
        : 'Courses and guidance to boost your job market chances',
      color: 'from-orange-500 to-amber-500'
    },
    {
      icon: Award,
      title: language === 'ar' ? 'شهادات معتمدة' : 'Certified Credentials',
      description: language === 'ar'
        ? 'احصل على شهادات رقمية موثقة لإضافتها لملفك'
        : 'Get verified digital certificates for your portfolio',
      color: 'from-pink-500 to-rose-500'
    },
    {
      icon: Sparkles,
      title: language === 'ar' ? 'تجربة شاملة' : 'Complete Experience',
      description: language === 'ar'
        ? 'من التسجيل حتى الشهادة - كل شيء في مكان واحد'
        : 'From registration to certification - everything in one place',
      color: 'from-indigo-500 to-purple-500'
    }
  ];

  return (
    <section className="container mx-auto py-16 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gradient">
          {language === 'ar' ? 'لماذا تختار تربص بلس؟' : 'Why Choose Taraboss Plus?'}
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          {language === 'ar' 
            ? 'نختلف عن البحث العشوائي بأننا نوفر لك تجربة متكاملة ومخصصة' 
            : 'Unlike random searching, we provide a complete personalized experience'}
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {values.map((value, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ y: -8, transition: { duration: 0.3 } }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl blur-xl -z-10"
                 style={{ background: `linear-gradient(135deg, var(--tw-gradient-stops))` }} />
            <div className="h-full p-6 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50 hover:border-primary/40 transition-all duration-300 shadow-card hover:shadow-elegant">
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${value.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <value.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors">{value.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
