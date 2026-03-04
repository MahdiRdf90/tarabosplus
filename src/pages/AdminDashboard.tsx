import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, Users, BookOpen, Building2, 
  GraduationCap, RefreshCw, CalendarClock
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AnimatedSection from "@/components/shared/AnimatedSection";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import AdminStatsCards from "@/components/admin/AdminStatsCards";
import AdminCoursesTab from "@/components/admin/AdminCoursesTab";
import AdminTraineesTab from "@/components/admin/AdminTraineesTab";
import AdminUsersTab from "@/components/admin/AdminUsersTab";
import AdminEnrollmentsTab from "@/components/admin/AdminEnrollmentsTab";
import AdminChartsSection from "@/components/admin/AdminChartsSection";
import AdvancedStatsSection from "@/components/admin/AdvancedStatsSection";
import ScheduledExportsManager from "@/components/admin/ScheduledExportsManager";

interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  points: number;
  level: number;
  city: string | null;
  avatar_url: string | null;
  education_level: string | null;
  field_of_study: string | null;
  created_at: string;
}

interface Opportunity {
  id: string;
  title: string;
  description: string | null;
  domain: string;
  city: string;
  type: string;
  duration_weeks: number | null;
  max_spots: number | null;
  available_spots: number | null;
  price: number | null;
  is_active: boolean | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string | null;
}

interface Booking {
  id: string;
  user_id: string;
  opportunity_id: string;
  status: string | null;
  booking_date: string | null;
  notes: string | null;
  created_at: string | null;
  profile?: {
    full_name: string | null;
    email: string | null;
    education_level: string | null;
    field_of_study: string | null;
    city: string | null;
  };
  opportunity?: {
    title: string;
    domain: string;
    type: string;
  };
}

interface CourseEnrollment {
  id: string;
  user_id: string;
  course_id: string;
  course_title: string;
  amount: number;
  payment_status: string;
  enrolled_at: string;
  completed_at: string | null;
}

interface DashboardStats {
  totalUsers: number;
  totalStudents: number;
  totalOrganizations: number;
  totalEnrollments: number;
  totalRevenue: number;
  activeOpportunities: number;
  pendingBookings: number;
  completedBookings: number;
}

export default function AdminDashboard() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalStudents: 0,
    totalOrganizations: 0,
    totalEnrollments: 0,
    totalRevenue: 0,
    activeOpportunities: 0,
    pendingBookings: 0,
    completedBookings: 0
  });

  useEffect(() => {
    document.title = language === 'ar' ? "لوحة تحكم المسؤولين | تربص بلس" : "Admin Dashboard | Taraboss Plus";
  }, [language]);

  useEffect(() => {
    if (user) {
      checkAdminRole();
    }
  }, [user]);

  const checkAdminRole = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (data) {
        setIsAdmin(true);
        await fetchAllData();
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      console.error('Error checking admin role:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllData = async () => {
    setRefreshing(true);
    try {
      // Fetch all profiles
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesData) {
        setProfiles(profilesData as Profile[]);
        
        const students = profilesData.filter(p => p.role === 'student').length;
        const orgs = profilesData.filter(p => p.role === 'organization').length;
        
        setStats(prev => ({
          ...prev,
          totalUsers: profilesData.length,
          totalStudents: students,
          totalOrganizations: orgs
        }));
      }

      // Fetch all opportunities (admin can see all)
      const { data: oppsData } = await supabase
        .from('opportunities')
        .select('*')
        .order('created_at', { ascending: false });

      if (oppsData) {
        setOpportunities(oppsData);
        setStats(prev => ({
          ...prev,
          activeOpportunities: oppsData.filter(o => o.is_active).length
        }));
      }

      // Fetch all bookings with profile and opportunity data
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select(`
          *,
          profile:profiles!bookings_user_id_fkey(full_name, email, education_level, field_of_study, city),
          opportunity:opportunities!bookings_opportunity_id_fkey(title, domain, type)
        `)
        .order('created_at', { ascending: false });

      if (bookingsData) {
        setBookings(bookingsData as Booking[]);
        setStats(prev => ({
          ...prev,
          pendingBookings: bookingsData.filter(b => b.status === 'pending').length,
          completedBookings: bookingsData.filter(b => b.status === 'completed').length
        }));
      }

      // Fetch all enrollments
      const { data: enrollmentsData } = await supabase
        .from('course_enrollments')
        .select('*')
        .order('enrolled_at', { ascending: false });

      if (enrollmentsData) {
        setEnrollments(enrollmentsData);
        const totalRevenue = enrollmentsData
          .filter(e => e.payment_status === 'completed')
          .reduce((sum, e) => sum + (e.amount || 0), 0);
        
        setStats(prev => ({
          ...prev,
          totalEnrollments: enrollmentsData.length,
          totalRevenue
        }));
      }

    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل في تحميل البيانات' : 'Failed to load data',
        variant: 'destructive'
      });
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <section className="container mx-auto pt-10 px-4">
        <Card className="p-8 text-center">
          <Shield className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">
            {language === 'ar' ? 'يجب تسجيل الدخول' : 'Login Required'}
          </h2>
          <Button onClick={() => navigate('/auth')}>
            {language === 'ar' ? 'تسجيل الدخول' : 'Login'}
          </Button>
        </Card>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="container mx-auto pt-10 px-4">
        <Card className="p-8 text-center border-destructive/50">
          <Shield className="w-16 h-16 mx-auto text-destructive mb-4" />
          <h2 className="text-xl font-bold mb-2">
            {language === 'ar' ? 'غير مصرح' : 'Access Denied'}
          </h2>
          <p className="text-muted-foreground mb-4">
            {language === 'ar' 
              ? 'ليس لديك صلاحيات الوصول إلى لوحة التحكم'
              : 'You do not have permission to access the admin dashboard'}
          </p>
          <Button onClick={() => navigate('/dashboard')}>
            {language === 'ar' ? 'العودة للوحة الرئيسية' : 'Go to Dashboard'}
          </Button>
        </Card>
      </section>
    );
  }

  return (
    <section className="container mx-auto pt-6 px-4 pb-8">
      {/* Header */}
      <AnimatedSection animation="fade-up" className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Shield className="text-primary" />
              {language === 'ar' ? 'لوحة تحكم المسؤولين' : 'Admin Dashboard'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'ar' 
                ? 'إدارة الدورات والمتدربين والإحصائيات'
                : 'Manage courses, trainees, and statistics'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchAllData}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 mx-1 ${refreshing ? 'animate-spin' : ''}`} />
              {language === 'ar' ? 'تحديث' : 'Refresh'}
            </Button>
            <Badge variant="default" className="bg-primary">
              <Shield className="w-3 h-3 mx-1" />
              {language === 'ar' ? 'مسؤول' : 'Admin'}
            </Badge>
          </div>
        </div>
      </AnimatedSection>

      {/* Stats Cards */}
      <AnimatedSection animation="fade-up" delay={0.1} className="mb-6">
        <AdminStatsCards stats={stats} />
      </AnimatedSection>

      {/* Charts */}
      <AnimatedSection animation="fade-up" delay={0.15} className="mb-6">
        <AdminChartsSection 
          profiles={profiles} 
          bookings={bookings} 
          opportunities={opportunities} 
        />
      </AnimatedSection>

      {/* Advanced Statistics */}
      <AnimatedSection animation="fade-up" delay={0.2} className="mb-6">
        <AdvancedStatsSection 
          profiles={profiles as any} 
          bookings={bookings as any} 
          opportunities={opportunities as any}
          enrollments={enrollments as any}
        />
      </AnimatedSection>

      {/* Tabs */}
      <AnimatedSection animation="fade-up" delay={0.25}>
        <Tabs defaultValue="courses" className="space-y-4">
          <TabsList className="flex-wrap h-auto gap-1">
            <TabsTrigger value="courses" className="flex items-center gap-1">
              <Building2 className="w-4 h-4" />
              {language === 'ar' ? 'الدورات' : 'Courses'}
            </TabsTrigger>
            <TabsTrigger value="trainees" className="flex items-center gap-1">
              <GraduationCap className="w-4 h-4" />
              {language === 'ar' ? 'المتدربون' : 'Trainees'}
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {language === 'ar' ? 'المستخدمون' : 'Users'}
            </TabsTrigger>
            <TabsTrigger value="enrollments" className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              {language === 'ar' ? 'التسجيلات' : 'Enrollments'}
            </TabsTrigger>
            <TabsTrigger value="scheduled" className="flex items-center gap-1">
              <CalendarClock className="w-4 h-4" />
              {language === 'ar' ? 'الجداول' : 'Scheduled'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses">
            <AdminCoursesTab 
              opportunities={opportunities} 
              onRefresh={fetchAllData}
            />
          </TabsContent>

          <TabsContent value="trainees">
            <AdminTraineesTab 
              bookings={bookings} 
              onRefresh={fetchAllData}
            />
          </TabsContent>

          <TabsContent value="users">
            <AdminUsersTab profiles={profiles} />
          </TabsContent>

          <TabsContent value="enrollments">
            <AdminEnrollmentsTab enrollments={enrollments} />
          </TabsContent>

          <TabsContent value="scheduled">
            <ScheduledExportsManager />
          </TabsContent>
        </Tabs>
      </AnimatedSection>
    </section>
  );
}
