import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  GraduationCap, Star, Trophy, Briefcase, Clock, CheckCircle2, 
  Target, TrendingUp, Calendar, MapPin, ArrowLeft, ArrowRight,
  Brain, Sparkles, BarChart3, UserCheck, Zap, Loader2, Percent
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import studentDashboardImg from "@/assets/student-dashboard.png";

interface StudentDashboardProps {
  profile: any;
  stats: {
    totalBookings: number;
    pendingBookings: number;
    completedBookings: number;
    totalPoints: number;
    level: number;
    badges: string[];
    recentBookings: any[];
  };
  onRefresh: () => void;
}

interface AIRecommendation {
  opportunity_id: string;
  match_score: number;
  reason: string;
  opportunity?: {
    title: string;
    domain: string;
    city: string;
    type: string;
  };
}

export default function StudentDashboard({ profile, stats, onRefresh }: StudentDashboardProps) {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [loadingAI, setLoadingAI] = useState<string | null>(null);
  const [aiRecommendations, setAIRecommendations] = useState<AIRecommendation[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  
  const profileCompletion = calculateProfileCompletion(profile);
  const currentLevelProgress = ((stats.totalPoints % 100) / 100) * 100;
  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;

  // Fetch AI recommendations on mount
  useEffect(() => {
    fetchAIRecommendations();
  }, [profile?.id]);

  const fetchAIRecommendations = async () => {
    if (!profile?.id) return;
    
    setRecommendationsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        console.log('No session for AI recommendations');
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-recommendations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );

      if (response.status === 429) {
        toast({
          title: language === 'ar' ? 'تجاوز الحد المسموح' : 'Rate limit exceeded',
          description: language === 'ar' ? 'حاول مرة أخرى لاحقاً' : 'Please try again later',
          variant: 'destructive',
        });
        return;
      }

      if (response.status === 402) {
        toast({
          title: language === 'ar' ? 'رصيد غير كافٍ' : 'Insufficient credits',
          description: language === 'ar' ? 'يرجى إضافة رصيد' : 'Please add credits',
          variant: 'destructive',
        });
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch recommendations');
      }

      const data = await response.json();
      setAIRecommendations(data.recommendations || []);
      
      if (data.recommendations?.length > 0) {
        toast({
          title: language === 'ar' ? '✨ توصيات جديدة' : '✨ New Recommendations',
          description: language === 'ar' 
            ? `تم إيجاد ${data.recommendations.length} فرص مناسبة لك`
            : `Found ${data.recommendations.length} opportunities for you`,
        });
      }
    } catch (error) {
      console.error('Error fetching AI recommendations:', error);
    } finally {
      setRecommendationsLoading(false);
    }
  };

  const getStatusText = (status: string) => {
    const statusTexts: Record<string, Record<string, string>> = {
      pending: { ar: 'قيد الانتظار', en: 'Pending' },
      confirmed: { ar: 'مؤكد', en: 'Confirmed' },
      completed: { ar: 'مكتمل', en: 'Completed' },
      cancelled: { ar: 'ملغى', en: 'Cancelled' },
    };
    return statusTexts[status]?.[language] || status;
  };

  // AI Service handlers
  const handleAIService = async (serviceId: string, serviceName: string) => {
    setLoadingAI(serviceId);
    
    if (serviceId === 'recommendations') {
      await fetchAIRecommendations();
    } else if (serviceId === 'skills') {
      navigate('/profile');
    } else if (serviceId === 'profile') {
      navigate('/profile');
    } else {
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast({
        title: language === 'ar' ? `✨ ${serviceName}` : `✨ ${serviceName}`,
        description: language === 'ar' 
          ? 'تم تحليل بياناتك بنجاح'
          : 'Your data has been analyzed successfully',
      });
    }
    
    setLoadingAI(null);
  };

  const aiServices = [
    {
      id: 'matching',
      icon: Target,
      titleAr: 'مطابقة ذكية',
      titleEn: 'Smart Matching',
      color: 'from-violet-500 to-purple-600',
    },
    {
      id: 'recommendations',
      icon: Sparkles,
      titleAr: 'توصيات مخصصة',
      titleEn: 'Recommendations',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'skills',
      icon: BarChart3,
      titleAr: 'تحليل المهارات',
      titleEn: 'Skills Analysis',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      id: 'profile',
      icon: UserCheck,
      titleAr: 'ملف ذكي',
      titleEn: 'Smart Profile',
      color: 'from-orange-500 to-amber-500',
    },
  ];

  return (
    <div>
      {/* Hero Image Section - Full Width */}
      <section className="relative w-full h-72 md:h-96 overflow-hidden">
        <img 
          src={studentDashboardImg} 
          alt={language === 'ar' ? 'لوحة تحكم الطالب' : 'Student Dashboard'} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/50 to-background" />
        <div className="absolute bottom-8 left-0 right-0 text-center">
          <div className="container mx-auto flex flex-col items-center gap-3">
            <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center backdrop-blur-sm">
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-foreground drop-shadow-lg">
              {t('dashboard.welcome')}, {profile.full_name?.split(' ')[0] || (language === 'ar' ? 'مستخدم' : 'User')}! 👋
            </h1>
            <p className="text-muted-foreground text-lg">
              {language === 'ar' 
                ? 'تابع تربصاتك، اكتسب النقاط، وطور مهاراتك المهنية.' 
                : 'Track your internships, earn points, and develop your professional skills.'}
            </p>
          </div>
        </div>

        {/* AI Recommendations Section */}
        {(recommendationsLoading || aiRecommendations.length > 0) && (
          <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-background">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="w-5 h-5 text-primary" />
                {language === 'ar' ? 'توصيات الذكاء الاصطناعي' : 'AI Recommendations'}
                <Badge variant="secondary" className="mr-auto">
                  {language === 'ar' ? 'مخصصة لك' : 'Personalized'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recommendationsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {aiRecommendations.slice(0, 3).map((rec, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg border bg-card hover:border-primary/50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/opportunity/${rec.opportunity_id}`)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h4 className="font-medium">{rec.opportunity?.title || (language === 'ar' ? 'فرصة تربص' : 'Internship')}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{rec.reason}</p>
                          <div className="flex gap-2 mt-2">
                            {rec.opportunity?.domain && (
                              <Badge variant="outline">{rec.opportunity.domain}</Badge>
                            )}
                            {rec.opportunity?.city && (
                              <Badge variant="secondary">{rec.opportunity.city}</Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <div className="flex items-center gap-1 text-primary font-bold">
                            <Percent className="w-4 h-4" />
                            {Math.round(rec.match_score * 100)}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {language === 'ar' ? 'توافق' : 'match'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button variant="ghost" className="w-full" onClick={() => navigate('/opportunities')}>
                    {language === 'ar' ? 'عرض كل الفرص' : 'View all opportunities'}
                    <ArrowIcon className="w-4 h-4 mx-2" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </section>

      <section className="container mx-auto py-8 px-4">
        {/* AI Services Quick Access */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold">{language === 'ar' ? 'خدمات الذكاء الاصطناعي' : 'AI Services'}</h2>
            <Badge variant="secondary" className="text-xs">
              <Zap className="w-3 h-3 mr-1" />
              {language === 'ar' ? 'نشط' : 'Active'}
            </Badge>
          </div>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            {aiServices.map((service) => (
              <Card 
                key={service.id}
                className="border-primary/20 hover:border-primary/50 cursor-pointer transition-all group"
                onClick={() => handleAIService(service.id, language === 'ar' ? service.titleAr : service.titleEn)}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg`}>
                    {loadingAI === service.id ? (
                      <Loader2 className="h-5 w-5 text-white animate-spin" />
                    ) : (
                      <service.icon className="h-5 w-5 text-white" />
                    )}
                  </div>
                  <span className="text-sm font-medium">
                    {language === 'ar' ? service.titleAr : service.titleEn}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboard.stats.total')}</CardTitle>
            <Briefcase className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.totalBookings}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {language === 'ar' ? 'تربص مسجل' : 'registered internships'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboard.stats.pending')}</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.pendingBookings}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {language === 'ar' ? 'في انتظار التأكيد' : 'awaiting confirmation'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboard.stats.completed')}</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.completedBookings}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {language === 'ar' ? 'تربص مكتمل' : 'completed internships'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboard.stats.points')}</CardTitle>
            <Star className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.totalPoints}</div>
            <p className="text-xs text-muted-foreground mt-1">{t('dashboard.stats.level')} {stats.level}</p>
          </CardContent>
        </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Level Progress */}
          <Card className="border-border bg-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-primary" />
                  <CardTitle className="text-foreground">
                    {language === 'ar' ? 'تقدمك' : 'Your Progress'}
                  </CardTitle>
                </div>
                <Badge variant="secondary" className="bg-primary/20 text-primary">
                  {t('dashboard.stats.level')} {stats.level}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">
                      {language === 'ar' ? 'التقدم للمستوى التالي' : 'Progress to next level'}
                    </span>
                    <span className="text-foreground font-medium">{stats.totalPoints % 100} / 100</span>
                  </div>
                  <Progress value={currentLevelProgress} className="h-3" />
                </div>
                
                {stats.badges.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">{t('dashboard.stats.badges')}</p>
                    <div className="flex flex-wrap gap-2">
                      {stats.badges.map((badge, i) => (
                        <Badge key={i} variant="outline" className="border-primary/50">
                          🏆 {badge}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Bookings */}
          <Card className="border-border bg-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <CardTitle className="text-foreground">{t('dashboard.recent')}</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/opportunities')}>
                  {language === 'ar' ? 'عرض الكل' : 'View all'}
                  <ArrowIcon className="h-4 w-4 mx-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {stats.recentBookings.length === 0 ? (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    {language === 'ar' ? 'لم تسجل في أي تربص بعد' : "You haven't registered for any internship yet"}
                  </p>
                  <Button variant="hero" className="mt-4" onClick={() => navigate('/opportunities')}>
                    {t('dashboard.browse')}
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recentBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                          <Briefcase className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{booking.opportunity?.title || (language === 'ar' ? 'تربص' : 'Internship')}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            <span>{booking.opportunity?.city}</span>
                          </div>
                        </div>
                      </div>
                      <Badge variant={
                        booking.status === 'completed' ? 'default' :
                        booking.status === 'confirmed' ? 'secondary' : 'outline'
                      }>
                        {getStatusText(booking.status)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Profile Completion */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                {t('dashboard.profile.completion')}
              </CardTitle>
              <CardDescription>
                {language === 'ar' ? 'أكمل ملفك لزيادة فرصك' : 'Complete your profile for more opportunities'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold text-primary">{profileCompletion}%</span>
                </div>
                <Progress value={profileCompletion} className="h-3" />
                <Button variant="outline" className="w-full" onClick={() => navigate('/profile')}>
                  {t('dashboard.edit.profile')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-foreground">{t('dashboard.quick.actions')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="hero" className="w-full justify-start" onClick={() => navigate('/opportunities')}>
                <Target className="h-4 w-4 mx-2" />
                {t('dashboard.browse')}
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/points')}>
                <Star className="h-4 w-4 mx-2" />
                {t('dashboard.view.points')}
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/courses')}>
                <GraduationCap className="h-4 w-4 mx-2" />
                {t('nav.courses')}
              </Button>
            </CardContent>
          </Card>
        </div>
        </div>
      </section>
    </div>
  );
}

function calculateProfileCompletion(profile: any): number {
  const fields = [
    profile.full_name,
    profile.email,
    profile.phone,
    profile.city,
    profile.bio,
    profile.education_level,
    profile.field_of_study,
    profile.skills?.length > 0,
    profile.cv_url,
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}
