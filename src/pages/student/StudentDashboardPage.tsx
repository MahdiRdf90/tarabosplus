import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  GraduationCap, Star, Trophy, Briefcase, Clock, CheckCircle2,
  Target, ArrowLeft, ArrowRight, Calendar,
  Brain, Sparkles, Loader2, ClipboardCheck, LayoutDashboard, Share2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import StudentEvaluationsSection from "@/components/student/StudentEvaluationsSection";
import ProfileShareModal from "@/components/profile/ProfileShareModal";

interface BookingWithDetails {
  id: string;
  status: string;
  created_at: string;
  opportunity: {
    title: string;
    domain: string;
    city: string;
  } | null;
}

interface TraineeEvaluation {
  id: string;
  overall_rating: number;
  punctuality_rating: number | null;
  communication_rating: number | null;
  technical_skills_rating: number | null;
  teamwork_rating: number | null;
  initiative_rating: number | null;
  strengths: string | null;
  areas_for_improvement: string | null;
  general_comment: string | null;
  would_recommend: boolean;
  created_at: string;
  evaluator?: {
    full_name: string;
  };
}

export default function StudentDashboardPage() {
  const { language } = useLanguage();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    totalPoints: 0,
    level: 1,
    badges: [] as string[],
  });
  const [recentBookings, setRecentBookings] = useState<BookingWithDetails[]>([]);
  const [evaluations, setEvaluations] = useState<TraineeEvaluation[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);

  const ArrowIcon = language === 'ar' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    document.title = language === 'ar' ? 'لوحة الطالب | تربص بلس' : 'Student Dashboard | Taraboss Plus';
    if (profile?.id) {
      fetchData();
    }
  }, [profile?.id, language]);

  const fetchData = async () => {
    if (!profile?.id) return;
    setLoading(true);
    try {
      // Fetch bookings
      const { data: bookings } = await supabase
        .from('bookings')
        .select(`
          id, status, created_at,
          opportunity:opportunities(title, domain, city)
        `)
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (bookings) {
        setRecentBookings(bookings as BookingWithDetails[]);
        setStats(prev => ({
          ...prev,
          totalBookings: bookings.length,
          pendingBookings: bookings.filter(b => b.status === 'pending').length,
          completedBookings: bookings.filter(b => b.status === 'completed').length,
        }));
      }

      // Fetch evaluations for this student
      const { data: evalsData } = await supabase
        .from('trainee_evaluations')
        .select(`
          id, overall_rating, punctuality_rating, communication_rating,
          technical_skills_rating, teamwork_rating, initiative_rating,
          strengths, areas_for_improvement, general_comment,
          would_recommend, created_at,
          evaluator:profiles!trainee_evaluations_evaluator_id_fkey(full_name)
        `)
        .eq('trainee_id', profile.id)
        .order('created_at', { ascending: false });

      if (evalsData) {
        setEvaluations(evalsData as any);
      }

      // Fetch profile stats
      setStats(prev => ({
        ...prev,
        totalPoints: profile.points || 0,
        level: profile.level || 1,
        badges: profile.badges || [],
      }));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: { ar: string; en: string }; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      pending: { label: { ar: 'قيد الانتظار', en: 'Pending' }, variant: 'secondary' },
      confirmed: { label: { ar: 'مؤكد', en: 'Confirmed' }, variant: 'default' },
      completed: { label: { ar: 'مكتمل', en: 'Completed' }, variant: 'default' },
      cancelled: { label: { ar: 'ملغى', en: 'Cancelled' }, variant: 'destructive' },
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge variant={config.variant}>{language === 'ar' ? config.label.ar : config.label.en}</Badge>;
  };

  if (loading) {
    return (
      <DashboardLayout role="student">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="student">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                {language === 'ar' ? 'مرحباً' : 'Welcome'}, {profile?.full_name?.split(' ')[0] || (language === 'ar' ? 'طالب' : 'Student')}! 👋
              </h1>
              <p className="text-muted-foreground">
                {language === 'ar' 
                  ? 'تابع تربصاتك وطور مهاراتك المهنية' 
                  : 'Track your internships and develop your skills'}
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => setShowShareModal(true)} className="gap-2">
            <Share2 className="w-4 h-4" />
            {language === 'ar' ? 'شارك ملفك' : 'Share Profile'}
          </Button>
        </div>

        {/* Tabs for Dashboard Sections */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview" className="gap-2">
              <LayoutDashboard className="w-4 h-4" />
              {language === 'ar' ? 'نظرة عامة' : 'Overview'}
            </TabsTrigger>
            <TabsTrigger value="evaluations" className="gap-2">
              <ClipboardCheck className="w-4 h-4" />
              {language === 'ar' ? 'التقييمات' : 'Evaluations'}
              {evaluations.length > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                  {evaluations.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'إجمالي الطلبات' : 'Total Applications'}
              </CardTitle>
              <Briefcase className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalBookings}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'قيد الانتظار' : 'Pending'}
              </CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.pendingBookings}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'مكتمل' : 'Completed'}
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.completedBookings}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'النقاط' : 'Points'}
              </CardTitle>
              <Star className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalPoints}</div>
              <p className="text-xs text-muted-foreground">
                {language === 'ar' ? 'المستوى' : 'Level'} {stats.level}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Target, title: { ar: 'استكشف الفرص', en: 'Explore' }, href: '/opportunities', color: 'from-violet-500 to-purple-600' },
            { icon: Sparkles, title: { ar: 'التوصيات', en: 'Recommendations' }, href: '/student/recommendations', color: 'from-blue-500 to-cyan-500' },
            { icon: Brain, title: { ar: 'تحليل المهارات', en: 'Skills' }, href: '/profile', color: 'from-emerald-500 to-teal-500' },
            { icon: Trophy, title: { ar: 'الإنجازات', en: 'Achievements' }, href: '/points', color: 'from-orange-500 to-amber-500' },
          ].map((action, i) => (
            <Card 
              key={i} 
              className="cursor-pointer hover:border-primary/50 transition-all group"
              onClick={() => navigate(action.href)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg`}>
                  <action.icon className="h-6 w-6 text-white" />
                </div>
                <span className="font-medium">{language === 'ar' ? action.title.ar : action.title.en}</span>
                <ArrowIcon className="w-4 h-4 mr-auto text-muted-foreground" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Progress & Recent Bookings */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Level Progress */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                <CardTitle>{language === 'ar' ? 'تقدمك' : 'Your Progress'}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">
                    {language === 'ar' ? 'التقدم للمستوى التالي' : 'Progress to next level'}
                  </span>
                  <span className="font-medium">{stats.totalPoints % 100} / 100</span>
                </div>
                <Progress value={(stats.totalPoints % 100)} className="h-3" />
              </div>
              {stats.badges.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {language === 'ar' ? 'الشارات' : 'Badges'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {stats.badges.map((badge, i) => (
                      <Badge key={i} variant="outline" className="border-primary/50">
                        🏆 {badge}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Bookings */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <CardTitle>{language === 'ar' ? 'آخر الطلبات' : 'Recent Applications'}</CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/student/applications')}>
                  {language === 'ar' ? 'عرض الكل' : 'View all'}
                  <ArrowIcon className="h-4 w-4 mx-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {recentBookings.length === 0 ? (
                <div className="text-center py-8">
                  <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground mb-4">
                    {language === 'ar' ? 'لم تقدم على أي فرصة بعد' : 'No applications yet'}
                  </p>
                  <Button onClick={() => navigate('/opportunities')}>
                    {language === 'ar' ? 'استكشف الفرص' : 'Explore Opportunities'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                      onClick={() => navigate(`/opportunity/${booking.id}`)}
                    >
                      <div>
                        <p className="font-medium">{booking.opportunity?.title || 'فرصة تربص'}</p>
                        <p className="text-sm text-muted-foreground">
                          {booking.opportunity?.domain} • {booking.opportunity?.city}
                        </p>
                      </div>
                      {getStatusBadge(booking.status)}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
          </TabsContent>

          <TabsContent value="evaluations">
            <StudentEvaluationsSection evaluations={evaluations} />
          </TabsContent>
        </Tabs>

        {/* Share Modal */}
        <ProfileShareModal open={showShareModal} onOpenChange={setShowShareModal} />
      </div>
    </DashboardLayout>
  );
}
