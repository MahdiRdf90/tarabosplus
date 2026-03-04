import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, Users, Briefcase, Building2, GraduationCap, 
  BookOpen, TrendingUp, RefreshCw, Loader2, CheckCircle2, XCircle, 
  CreditCard, UserCog, MessageSquare
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import AdminChartsSection from "@/components/admin/AdminChartsSection";
import AdvancedStatsSection from "@/components/admin/AdvancedStatsSection";
import AdminPDFReports from "@/components/admin/AdminPDFReports";
import AdminEnrollmentsManagement from "@/components/admin/AdminEnrollmentsManagement";
import AdminConsultantsTab from "@/components/admin/AdminConsultantsTab";
import AdminConsultationsTab from "@/components/admin/AdminConsultationsTab";

interface Stats {
  totalUsers: number;
  totalStudents: number;
  totalOrganizations: number;
  totalOpportunities: number;
  activeOpportunities: number;
  totalBookings: number;
  pendingBookings: number;
  completedBookings: number;
  totalRevenue: number;
}

export default function AdminDashboardPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalStudents: 0,
    totalOrganizations: 0,
    totalOpportunities: 0,
    activeOpportunities: 0,
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    totalRevenue: 0,
  });
  const [profiles, setProfiles] = useState<any[]>([]);
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);

  useEffect(() => {
    document.title = language === 'ar' ? 'لوحة المسؤول | تربص بلس' : 'Admin Dashboard | Taraboss Plus';
    if (user) {
      checkAdminRole();
    }
  }, [user, language]);

  const checkAdminRole = async () => {
    if (!user) return;
    try {
      const { data } = await supabase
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
      // Fetch profiles
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesData) {
        setProfiles(profilesData);
        setStats(prev => ({
          ...prev,
          totalUsers: profilesData.length,
          totalStudents: profilesData.filter(p => p.role === 'student').length,
          totalOrganizations: profilesData.filter(p => p.role === 'organization').length,
        }));
      }

      // Fetch opportunities
      const { data: oppsData } = await supabase
        .from('opportunities')
        .select('*')
        .order('created_at', { ascending: false });

      if (oppsData) {
        setOpportunities(oppsData);
        setStats(prev => ({
          ...prev,
          totalOpportunities: oppsData.length,
          activeOpportunities: oppsData.filter(o => o.is_active).length,
        }));
      }

      // Fetch bookings
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select(`
          *,
          profile:profiles!bookings_user_id_fkey(full_name, email),
          opportunity:opportunities!bookings_opportunity_id_fkey(title, domain)
        `)
        .order('created_at', { ascending: false });

      if (bookingsData) {
        setBookings(bookingsData);
        setStats(prev => ({
          ...prev,
          totalBookings: bookingsData.length,
          pendingBookings: bookingsData.filter(b => b.status === 'pending').length,
          completedBookings: bookingsData.filter(b => b.status === 'completed').length,
        }));
      }

      // Fetch enrollments
      const { data: enrollmentsData } = await supabase
        .from('course_enrollments')
        .select('*')
        .order('enrolled_at', { ascending: false });

      if (enrollmentsData) {
        setEnrollments(enrollmentsData);
        const revenue = enrollmentsData
          .filter(e => e.payment_status === 'completed')
          .reduce((sum, e) => sum + (e.amount || 0), 0);
        setStats(prev => ({ ...prev, totalRevenue: revenue }));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل البيانات' : 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const updateBookingStatus = async (id: string, status: 'confirmed' | 'cancelled') => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: language === 'ar' ? 'تم التحديث' : 'Updated',
      });
      fetchAllData();
    } catch (error) {
      toast({ title: language === 'ar' ? 'خطأ' : 'Error', variant: 'destructive' });
    }
  };

  const toggleOpportunityStatus = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('opportunities')
        .update({ is_active: !isActive })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: language === 'ar' ? 'تم التحديث' : 'Updated',
      });
      fetchAllData();
    } catch (error) {
      toast({ title: language === 'ar' ? 'خطأ' : 'Error', variant: 'destructive' });
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="admin">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!isAdmin) {
    return (
      <DashboardLayout role="admin">
        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
          <Shield className="w-16 h-16 text-destructive" />
          <h2 className="text-xl font-bold">
            {language === 'ar' ? 'غير مصرح' : 'Access Denied'}
          </h2>
          <Button onClick={() => navigate('/dashboard')}>
            {language === 'ar' ? 'العودة' : 'Go Back'}
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Shield className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                {language === 'ar' ? 'لوحة تحكم المسؤول' : 'Admin Dashboard'}
              </h1>
              <p className="text-muted-foreground">
                {language === 'ar' ? 'إدارة المنصة والمستخدمين' : 'Manage platform and users'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={fetchAllData} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 mx-1 ${refreshing ? 'animate-spin' : ''}`} />
              {language === 'ar' ? 'تحديث' : 'Refresh'}
            </Button>
            <Badge className="bg-primary">
              <Shield className="w-3 h-3 mx-1" />
              {language === 'ar' ? 'مسؤول' : 'Admin'}
            </Badge>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'الطلاب' : 'Students'}
              </CardTitle>
              <GraduationCap className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalStudents}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'المؤسسات' : 'Companies'}
              </CardTitle>
              <Building2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalOrganizations}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'الفرص النشطة' : 'Active Opportunities'}
              </CardTitle>
              <Briefcase className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.activeOpportunities}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'الطلبات المعلقة' : 'Pending'}
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.pendingBookings}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <AdminChartsSection 
          profiles={profiles} 
          bookings={bookings} 
          opportunities={opportunities} 
        />

        {/* Advanced Stats */}
        <AdvancedStatsSection
          profiles={profiles}
          bookings={bookings}
          opportunities={opportunities}
          enrollments={enrollments}
        />

        {/* PDF Reports */}
        <AdminPDFReports 
          data={{
            profiles,
            opportunities,
            bookings,
            enrollments,
            stats: {
              totalStudents: stats.totalStudents,
              totalOrganizations: stats.totalOrganizations,
              activeOpportunities: stats.activeOpportunities,
              pendingBookings: stats.pendingBookings,
              completedBookings: stats.completedBookings,
              totalRevenue: stats.totalRevenue,
            }
          }}
        />

        {/* Management Tabs */}
        <Tabs defaultValue="trainees" className="space-y-4">
          <TabsList className="flex-wrap h-auto gap-1">
            <TabsTrigger value="trainees" className="flex items-center gap-1">
              <GraduationCap className="w-4 h-4" />
              {language === 'ar' ? 'المتدربون' : 'Trainees'}
            </TabsTrigger>
            <TabsTrigger value="opportunities" className="flex items-center gap-1">
              <Briefcase className="w-4 h-4" />
              {language === 'ar' ? 'الفرص' : 'Opportunities'}
            </TabsTrigger>
            <TabsTrigger value="enrollments" className="flex items-center gap-1">
              <CreditCard className="w-4 h-4" />
              {language === 'ar' ? 'التسجيلات' : 'Enrollments'}
            </TabsTrigger>
            <TabsTrigger value="consultants" className="flex items-center gap-1">
              <UserCog className="w-4 h-4" />
              {language === 'ar' ? 'المستشارين' : 'Consultants'}
            </TabsTrigger>
            <TabsTrigger value="consultations" className="flex items-center gap-1">
              <MessageSquare className="w-4 h-4" />
              {language === 'ar' ? 'الاستشارات' : 'Consultations'}
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {language === 'ar' ? 'المستخدمون' : 'Users'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trainees">
            <Card>
              <CardHeader>
                <CardTitle>{language === 'ar' ? 'طلبات المتدربين' : 'Trainee Applications'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bookings.slice(0, 10).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="font-medium">{booking.profile?.full_name || 'طالب'}</p>
                        <p className="text-sm text-muted-foreground">
                          {booking.opportunity?.title} • {booking.opportunity?.domain}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={
                          booking.status === 'confirmed' ? 'default' 
                          : booking.status === 'completed' ? 'default'
                          : booking.status === 'cancelled' ? 'destructive'
                          : 'secondary'
                        }>
                          {booking.status === 'pending' && (language === 'ar' ? 'معلق' : 'Pending')}
                          {booking.status === 'confirmed' && (language === 'ar' ? 'مؤكد' : 'Confirmed')}
                          {booking.status === 'completed' && (language === 'ar' ? 'مكتمل' : 'Completed')}
                          {booking.status === 'cancelled' && (language === 'ar' ? 'ملغى' : 'Cancelled')}
                        </Badge>
                        {booking.status === 'pending' && (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => updateBookingStatus(booking.id, 'confirmed')}>
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => updateBookingStatus(booking.id, 'cancelled')}>
                              <XCircle className="h-4 w-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="opportunities">
            <Card>
              <CardHeader>
                <CardTitle>{language === 'ar' ? 'إدارة الفرص' : 'Manage Opportunities'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {opportunities.slice(0, 10).map((opp) => (
                    <div key={opp.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="font-medium">{opp.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {opp.domain} • {opp.city}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={opp.is_active ? 'default' : 'secondary'}>
                          {opp.is_active ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'معطل' : 'Inactive')}
                        </Badge>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => toggleOpportunityStatus(opp.id, opp.is_active)}
                        >
                          {opp.is_active ? (language === 'ar' ? 'تعطيل' : 'Disable') : (language === 'ar' ? 'تفعيل' : 'Enable')}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>{language === 'ar' ? 'المستخدمون' : 'Users'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {profiles.slice(0, 10).map((profile) => (
                    <div key={profile.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="font-medium">{profile.full_name || 'مستخدم'}</p>
                        <p className="text-sm text-muted-foreground">{profile.email}</p>
                      </div>
                      <Badge variant={profile.role === 'student' ? 'default' : 'secondary'}>
                        {profile.role === 'student' && (language === 'ar' ? 'طالب' : 'Student')}
                        {profile.role === 'organization' && (language === 'ar' ? 'مؤسسة' : 'Company')}
                        {profile.role === 'admin' && (language === 'ar' ? 'مسؤول' : 'Admin')}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="enrollments">
            <AdminEnrollmentsManagement 
              enrollments={enrollments}
              onRefresh={fetchAllData}
            />
          </TabsContent>

          <TabsContent value="consultants">
            <AdminConsultantsTab onRefresh={fetchAllData} />
          </TabsContent>

          <TabsContent value="consultations">
            <AdminConsultationsTab />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
