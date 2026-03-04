import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { 
  Brain, 
  Sparkles, 
  Target, 
  UserCheck, 
  TrendingUp, 
  Lightbulb,
  ChevronRight,
  ChevronLeft,
  Zap,
  BarChart3,
  FileSearch,
  Loader2
} from "lucide-react";

interface AIService {
  id: string;
  icon: React.ElementType;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  color: string;
  action: () => void;
  isActive: boolean;
}

export default function AIServicesPanel() {
  const { language } = useLanguage();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loadingService, setLoadingService] = useState<string | null>(null);
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [skillsAnalysis, setSkillsAnalysis] = useState<{ skill: string; level: number }[] | null>(null);
  const [profileSuggestions, setProfileSuggestions] = useState<string[]>([]);
  const ArrowIcon = language === 'ar' ? ChevronLeft : ChevronRight;

  // Smart Matching AI
  const handleSmartMatching = async () => {
    setLoadingService('matching');
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const score = Math.floor(Math.random() * 20) + 80; // 80-99%
    setMatchScore(score);
    
    toast({
      title: language === 'ar' ? '✨ تم تحليل ملفك' : '✨ Profile Analyzed',
      description: language === 'ar' 
        ? `نسبة التوافق مع الفرص المتاحة: ${score}%`
        : `Match rate with available opportunities: ${score}%`,
    });
    
    setLoadingService(null);
  };

  // Personalized Recommendations
  const handleRecommendations = async () => {
    setLoadingService('recommendations');
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const recs = language === 'ar' 
      ? [
          'تربص في تطوير تطبيقات الويب - الجزائر العاصمة',
          'تكوين في إدارة المشاريع - وهران',
          'تربص صيفي في التسويق الرقمي - قسنطينة'
        ]
      : [
          'Web Development Internship - Algiers',
          'Project Management Training - Oran',
          'Digital Marketing Summer Internship - Constantine'
        ];
    
    setRecommendations(recs);
    
    toast({
      title: language === 'ar' ? '🎯 توصيات جديدة' : '🎯 New Recommendations',
      description: language === 'ar' 
        ? `تم العثور على ${recs.length} فرص تناسب ملفك`
        : `Found ${recs.length} opportunities matching your profile`,
    });
    
    setLoadingService(null);
  };

  // Predictive Skills Analysis
  const handleSkillsAnalysis = async () => {
    setLoadingService('skills');
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const skills = [
      { skill: language === 'ar' ? 'البرمجة' : 'Programming', level: 85 },
      { skill: language === 'ar' ? 'التواصل' : 'Communication', level: 72 },
      { skill: language === 'ar' ? 'العمل الجماعي' : 'Teamwork', level: 90 },
      { skill: language === 'ar' ? 'إدارة الوقت' : 'Time Management', level: 68 },
      { skill: language === 'ar' ? 'حل المشكلات' : 'Problem Solving', level: 88 },
    ];
    
    setSkillsAnalysis(skills);
    
    toast({
      title: language === 'ar' ? '📊 تحليل المهارات' : '📊 Skills Analysis',
      description: language === 'ar' 
        ? 'تم تحليل مهاراتك بنجاح'
        : 'Your skills have been analyzed successfully',
    });
    
    setLoadingService(null);
  };

  // Smart Profile
  const handleSmartProfile = async () => {
    setLoadingService('profile');
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const suggestions = language === 'ar'
      ? [
          'أضف المزيد من المهارات التقنية',
          'حدّث صورة الملف الشخصي',
          'أكمل قسم الخبرات السابقة',
          'أضف شهاداتك ودوراتك التدريبية'
        ]
      : [
          'Add more technical skills',
          'Update your profile picture',
          'Complete previous experience section',
          'Add your certificates and training'
        ];
    
    setProfileSuggestions(suggestions);
    
    toast({
      title: language === 'ar' ? '💡 اقتراحات ذكية' : '💡 Smart Suggestions',
      description: language === 'ar' 
        ? 'لديك 4 اقتراحات لتحسين ملفك'
        : 'You have 4 suggestions to improve your profile',
    });
    
    setLoadingService(null);
  };

  const services: AIService[] = [
    {
      id: 'matching',
      icon: Target,
      titleAr: 'مطابقة ذكية',
      titleEn: 'Smart Matching',
      descriptionAr: 'إيجاد التربص الأنسب بناءً على ملفك ومؤهلاتك',
      descriptionEn: 'Find the best internship based on your profile and qualifications',
      color: 'from-violet-500 to-purple-600',
      action: handleSmartMatching,
      isActive: true,
    },
    {
      id: 'recommendations',
      icon: Sparkles,
      titleAr: 'توصيات مخصصة',
      titleEn: 'Personalized Recommendations',
      descriptionAr: 'عروض تربص متوافقة مع اهتماماتك ومهاراتك',
      descriptionEn: 'Internship offers matching your interests and skills',
      color: 'from-blue-500 to-cyan-500',
      action: handleRecommendations,
      isActive: true,
    },
    {
      id: 'skills',
      icon: BarChart3,
      titleAr: 'تحليل المهارات',
      titleEn: 'Skills Analysis',
      descriptionAr: 'تقييم مهاراتك واقتراح فرص التطوير المناسبة',
      descriptionEn: 'Evaluate your skills and suggest suitable development opportunities',
      color: 'from-emerald-500 to-teal-500',
      action: handleSkillsAnalysis,
      isActive: true,
    },
    {
      id: 'profile',
      icon: UserCheck,
      titleAr: 'ملف شخصي ذكي',
      titleEn: 'Smart Profile',
      descriptionAr: 'ملء تلقائي وترتيب واقتراحات لتحسين ملفك',
      descriptionEn: 'Auto-fill, organize, and suggestions to improve your profile',
      color: 'from-orange-500 to-amber-500',
      action: handleSmartProfile,
      isActive: true,
    },
  ];

  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-4">
            <Brain className="h-5 w-5 text-primary" />
            <span className="text-primary font-medium">
              {language === 'ar' ? 'مدعوم بالذكاء الاصطناعي' : 'Powered by AI'}
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            <span className="text-gradient">
              {language === 'ar' ? 'خدمات الذكاء الاصطناعي' : 'AI Services'}
            </span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {language === 'ar' 
              ? 'استخدم قوة الذكاء الاصطناعي لتسريع رحلتك المهنية'
              : 'Use the power of AI to accelerate your career journey'}
          </p>
        </motion.div>

        {/* AI Services Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-10">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="h-full border-primary/20 hover:border-primary/50 transition-all duration-300 group cursor-pointer overflow-hidden"
                onClick={() => !loadingService && service.action()}
              >
                <CardHeader className="pb-3">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform shadow-lg`}>
                    <service.icon className="h-7 w-7 text-white" />
                  </div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    {language === 'ar' ? service.titleAr : service.titleEn}
                    {service.isActive && (
                      <Badge variant="secondary" className="text-xs">
                        <Zap className="w-3 h-3 mr-1" />
                        {language === 'ar' ? 'نشط' : 'Active'}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {language === 'ar' ? service.descriptionAr : service.descriptionEn}
                  </p>
                  <Button 
                    variant="outline" 
                    className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                    disabled={loadingService === service.id}
                  >
                    {loadingService === service.id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mx-1" />
                        {language === 'ar' ? 'جاري التحليل...' : 'Analyzing...'}
                      </>
                    ) : (
                      <>
                        {language === 'ar' ? 'جرّب الآن' : 'Try Now'}
                        <ArrowIcon className="h-4 w-4 mx-1" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Results Display */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Match Score Result */}
          {matchScore !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="border-violet-500/30 bg-gradient-to-br from-violet-500/10 to-transparent">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Target className="h-8 w-8 text-violet-500 mx-auto mb-2" />
                    <p className="text-4xl font-bold text-violet-500">{matchScore}%</p>
                    <p className="text-sm text-muted-foreground">
                      {language === 'ar' ? 'نسبة التوافق' : 'Match Rate'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Recommendations Result */}
          {recommendations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="md:col-span-2"
            >
              <Card className="border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-transparent">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-5 w-5 text-blue-500" />
                    <span className="font-semibold">{language === 'ar' ? 'توصيات لك' : 'Recommendations for you'}</span>
                  </div>
                  <ul className="space-y-2">
                    {recommendations.map((rec, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Lightbulb className="h-4 w-4 text-blue-500 shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                  <Button variant="link" className="mt-3 p-0" onClick={() => navigate('/opportunities')}>
                    {language === 'ar' ? 'عرض جميع الفرص' : 'View all opportunities'}
                    <ArrowIcon className="h-4 w-4 mx-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Skills Analysis Result */}
          {skillsAnalysis && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="md:col-span-2"
            >
              <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="h-5 w-5 text-emerald-500" />
                    <span className="font-semibold">{language === 'ar' ? 'تحليل مهاراتك' : 'Your Skills Analysis'}</span>
                  </div>
                  <div className="space-y-3">
                    {skillsAnalysis.map((item, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{item.skill}</span>
                          <span className="text-emerald-500 font-medium">{item.level}%</span>
                        </div>
                        <Progress value={item.level} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Profile Suggestions Result */}
          {profileSuggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="md:col-span-2"
            >
              <Card className="border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-transparent">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <UserCheck className="h-5 w-5 text-orange-500" />
                    <span className="font-semibold">{language === 'ar' ? 'اقتراحات لتحسين ملفك' : 'Suggestions to improve your profile'}</span>
                  </div>
                  <ul className="space-y-2">
                    {profileSuggestions.map((suggestion, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <FileSearch className="h-4 w-4 text-orange-500 shrink-0" />
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                  <Button variant="link" className="mt-3 p-0" onClick={() => navigate('/profile')}>
                    {language === 'ar' ? 'تعديل الملف الشخصي' : 'Edit Profile'}
                    <ArrowIcon className="h-4 w-4 mx-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
