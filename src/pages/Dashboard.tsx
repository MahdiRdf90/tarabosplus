import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import StudentDashboard from "@/components/dashboards/StudentDashboard";
import OrganizationDashboard from "@/components/dashboards/OrganizationDashboard";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Dashboard() {
  const { profile, user, loading: authLoading } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    totalPoints: 0,
    level: 1,
    badges: [] as string[],
    recentBookings: [] as any[],
    opportunities: [] as any[],
  });
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    document.title = language === 'ar' ? "لوحة التحكم | تربص بلس" : "Dashboard | Taraboss Plus";
  }, [language]);

  useEffect(() => {
    if (user) {
      checkAdminAndRedirect();
    }
  }, [user]);

  useEffect(() => {
    if (profile?.id && !isAdmin) {
      fetchDashboardData();
    }
  }, [profile?.id, isAdmin]);

  const checkAdminAndRedirect = async () => {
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
        navigate('/admin/dashboard', { replace: true });
        return;
      }
    } catch (error) {
      console.error('Error checking admin role:', error);
    }
  };

  const fetchDashboardData = async () => {
    if (!profile?.id) return;
    setLoading(true);

    try {
      // Fetch bookings
      const { data: bookings } = await supabase
        .from('bookings')
        .select(`
          *,
          opportunity:opportunities(*)
        `)
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(5);

      // Fetch opportunities (for organizations)
      const { data: opportunities } = await supabase
        .from('opportunities')
        .select('*')
        .eq('organization_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(10);

      // Calculate stats
      const allBookings = bookings || [];
      const pending = allBookings.filter(b => b.status === 'pending').length;
      const completed = allBookings.filter(b => b.status === 'completed').length;

      setStats({
        totalBookings: allBookings.length,
        pendingBookings: pending,
        completedBookings: completed,
        totalPoints: profile.points || 0,
        level: profile.level || 1,
        badges: profile.badges || [],
        recentBookings: allBookings,
        opportunities: opportunities || [],
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">
          {language === 'ar' ? 'يرجى تسجيل الدخول للوصول إلى لوحة التحكم' : 'Please login to access the dashboard'}
        </p>
      </div>
    );
  }

  // Redirect to role-specific dashboard
  if (profile.role === 'organization') {
    return <OrganizationDashboard profile={profile} stats={stats} onRefresh={fetchDashboardData} />;
  }

  return <StudentDashboard profile={profile} stats={stats} onRefresh={fetchDashboardData} />;
}
