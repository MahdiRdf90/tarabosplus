import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Calendar, Clock, Users, DollarSign, Star, Bell, 
  Video, Phone, MessageSquare, CheckCircle, XCircle,
  PlayCircle, StopCircle, FileText
} from "lucide-react";
import { format, parseISO, isToday, isTomorrow, isPast } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";

interface ConsultantProfile {
  id: string;
  full_name: string;
  full_name_ar: string | null;
  specialization: string;
  specialization_ar: string | null;
  years_of_experience: number;
  session_duration_minutes: number;
  session_price: number;
  rating: number;
  total_reviews: number;
  bio: string | null;
  bio_ar: string | null;
  avatar_url: string | null;
  session_types: string[];
  is_active: boolean;
}

interface Consultation {
  id: string;
  user_id: string;
  scheduled_date: string;
  scheduled_time: string;
  session_type: string;
  duration_minutes: number;
  amount: number;
  status: string;
  payment_status: string;
  user_notes: string | null;
  consultant_notes: string | null;
  user_profile?: {
    full_name: string | null;
    email: string | null;
    avatar_url: string | null;
  };
}

interface Availability {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

const ConsultantDashboard = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notifications, unreadCount } = useRealtimeNotifications();
  
  const [consultantProfile, setConsultantProfile] = useState<ConsultantProfile | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    upcoming: 0,
    completed: 0,
    totalEarnings: 0,
    avgRating: 0
  });

  const content = {
    ar: {
      title: "لوحة تحكم المستشار",
      tabs: {
        overview: "نظرة عامة",
        sessions: "الجلسات",
        availability: "التوفر",
        profile: "الملف الشخصي"
      },
      stats: {
        upcoming: "الجلسات القادمة",
        completed: "الجلسات المكتملة",
        earnings: "الأرباح",
        rating: "التقييم"
      },
      sessions: {
        title: "جلساتي",
        upcoming: "القادمة",
        past: "السابقة",
        noSessions: "لا توجد جلسات",
        client: "المستفيد",
        date: "التاريخ",
        time: "الوقت",
        type: "النوع",
        duration: "المدة",
        status: "الحالة",
        notes: "ملاحظات",
        addNotes: "إضافة ملاحظات",
        saveNotes: "حفظ الملاحظات",
        startSession: "بدء الجلسة",
        endSession: "إنهاء الجلسة",
        today: "اليوم",
        tomorrow: "غداً"
      },
      availability: {
        title: "إدارة التوفر",
        days: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
        from: "من",
        to: "إلى",
        available: "متاح",
        pauseBookings: "إيقاف الحجوزات مؤقتاً"
      },
      sessionTypes: {
        chat: "محادثة كتابية",
        voice: "مكالمة صوتية",
        video: "مكالمة فيديو"
      },
      statusTypes: {
        pending: "قيد الانتظار",
        confirmed: "مؤكدة",
        in_progress: "جارية",
        completed: "مكتملة",
        cancelled: "ملغاة"
      },
      currency: "د.ج",
      minutes: "دقيقة",
      notAuthorized: "غير مصرح لك بالوصول لهذه الصفحة",
      goBack: "العودة"
    },
    en: {
      title: "Consultant Dashboard",
      tabs: {
        overview: "Overview",
        sessions: "Sessions",
        availability: "Availability",
        profile: "Profile"
      },
      stats: {
        upcoming: "Upcoming Sessions",
        completed: "Completed Sessions",
        earnings: "Earnings",
        rating: "Rating"
      },
      sessions: {
        title: "My Sessions",
        upcoming: "Upcoming",
        past: "Past",
        noSessions: "No sessions",
        client: "Client",
        date: "Date",
        time: "Time",
        type: "Type",
        duration: "Duration",
        status: "Status",
        notes: "Notes",
        addNotes: "Add Notes",
        saveNotes: "Save Notes",
        startSession: "Start Session",
        endSession: "End Session",
        today: "Today",
        tomorrow: "Tomorrow"
      },
      availability: {
        title: "Manage Availability",
        days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        from: "From",
        to: "To",
        available: "Available",
        pauseBookings: "Pause Bookings"
      },
      sessionTypes: {
        chat: "Text Chat",
        voice: "Voice Call",
        video: "Video Call"
      },
      statusTypes: {
        pending: "Pending",
        confirmed: "Confirmed",
        in_progress: "In Progress",
        completed: "Completed",
        cancelled: "Cancelled"
      },
      currency: "DZD",
      minutes: "minutes",
      notAuthorized: "You are not authorized to access this page",
      goBack: "Go Back"
    }
  };

  const t = content[language];

  useEffect(() => {
    if (user) {
      fetchConsultantData();
    }
  }, [user]);

  const fetchConsultantData = async () => {
    if (!user) return;

    try {
      // Fetch consultant profile
      const { data: consultant, error: consultantError } = await supabase
        .from("consultants")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (consultantError) throw consultantError;

      if (!consultant) {
        setLoading(false);
        return;
      }

      setConsultantProfile(consultant);

      // Fetch consultations
      const { data: sessionsData, error: sessionsError } = await supabase
        .from("paid_consultations")
        .select("*")
        .eq("consultant_id", consultant.id)
        .order("scheduled_date", { ascending: true });

      if (sessionsError) throw sessionsError;

      // Fetch user profiles for consultations
      const userIds = sessionsData?.map(s => s.user_id) || [];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name, email, avatar_url")
        .in("user_id", userIds);

      const consultationsWithProfiles = (sessionsData || []).map(session => ({
        ...session,
        user_profile: profiles?.find(p => p.user_id === session.user_id)
      }));

      setConsultations(consultationsWithProfiles);

      // Fetch availability
      const { data: availabilityData, error: availabilityError } = await supabase
        .from("consultant_availability")
        .select("*")
        .eq("consultant_id", consultant.id)
        .order("day_of_week");

      if (availabilityError) throw availabilityError;
      setAvailability(availabilityData || []);

      // Calculate stats
      const upcoming = consultationsWithProfiles.filter(c => 
        !isPast(parseISO(c.scheduled_date)) && c.status !== 'cancelled'
      ).length;
      const completed = consultationsWithProfiles.filter(c => c.status === 'completed').length;
      const totalEarnings = consultationsWithProfiles
        .filter(c => c.payment_status === 'completed')
        .reduce((sum, c) => sum + Number(c.amount), 0);

      setStats({
        upcoming,
        completed,
        totalEarnings,
        avgRating: consultant.rating || 0
      });

    } catch (error) {
      console.error("Error fetching consultant data:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateSessionStatus = async (sessionId: string, status: string) => {
    try {
      const { error } = await supabase
        .from("paid_consultations")
        .update({ status })
        .eq("id", sessionId);

      if (error) throw error;
      
      toast.success(language === "ar" ? "تم تحديث الحالة" : "Status updated");
      fetchConsultantData();
    } catch (error) {
      console.error("Error updating session:", error);
      toast.error(language === "ar" ? "حدث خطأ" : "Error occurred");
    }
  };

  const saveConsultantNotes = async (sessionId: string, notes: string) => {
    try {
      const { error } = await supabase
        .from("paid_consultations")
        .update({ consultant_notes: notes })
        .eq("id", sessionId);

      if (error) throw error;
      
      toast.success(language === "ar" ? "تم حفظ الملاحظات" : "Notes saved");
      fetchConsultantData();
    } catch (error) {
      console.error("Error saving notes:", error);
      toast.error(language === "ar" ? "حدث خطأ" : "Error occurred");
    }
  };

  const toggleAvailability = async (availId: string, isAvailable: boolean) => {
    try {
      const { error } = await supabase
        .from("consultant_availability")
        .update({ is_available: isAvailable })
        .eq("id", availId);

      if (error) throw error;
      fetchConsultantData();
    } catch (error) {
      console.error("Error toggling availability:", error);
    }
  };

  const getSessionIcon = (type: string) => {
    switch (type) {
      case "video": return <Video className="h-4 w-4" />;
      case "voice": return <Phone className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "outline",
      confirmed: "default",
      in_progress: "secondary",
      completed: "default",
      cancelled: "destructive"
    };
    return (
      <Badge variant={variants[status] || "outline"}>
        {t.statusTypes[status as keyof typeof t.statusTypes] || status}
      </Badge>
    );
  };

  const getDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return t.sessions.today;
    if (isTomorrow(date)) return t.sessions.tomorrow;
    return format(date, "PPP", { locale: language === "ar" ? ar : enUS });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground mb-4">{t.notAuthorized}</p>
            <Button onClick={() => navigate("/auth")}>{t.goBack}</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!consultantProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground mb-4">{t.notAuthorized}</p>
            <Button onClick={() => navigate("/")}>{t.goBack}</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const upcomingSessions = consultations.filter(c => 
    !isPast(parseISO(c.scheduled_date)) && c.status !== 'cancelled'
  );
  const pastSessions = consultations.filter(c => 
    isPast(parseISO(c.scheduled_date)) || c.status === 'completed'
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-primary">
              <AvatarImage src={consultantProfile.avatar_url || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {consultantProfile.full_name?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">
                {language === "ar" ? consultantProfile.full_name_ar || consultantProfile.full_name : consultantProfile.full_name}
              </h1>
              <p className="text-muted-foreground">
                {language === "ar" ? consultantProfile.specialization_ar || consultantProfile.specialization : consultantProfile.specialization}
              </p>
            </div>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ms-auto">
                <Bell className="h-3 w-3 me-1" />
                {unreadCount}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">{t.tabs.overview}</TabsTrigger>
            <TabsTrigger value="sessions">{t.tabs.sessions}</TabsTrigger>
            <TabsTrigger value="availability">{t.tabs.availability}</TabsTrigger>
            <TabsTrigger value="profile">{t.tabs.profile}</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
                    <Calendar className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.upcoming}</p>
                    <p className="text-sm text-muted-foreground">{t.stats.upcoming}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.completed}</p>
                    <p className="text-sm text-muted-foreground">{t.stats.completed}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-full bg-amber-100 dark:bg-amber-900">
                    <DollarSign className="h-6 w-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.totalEarnings.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">{t.stats.earnings} ({t.currency})</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
                    <Star className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.avgRating.toFixed(1)}</p>
                    <p className="text-sm text-muted-foreground">{t.stats.rating}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Sessions Preview */}
            <Card>
              <CardHeader>
                <CardTitle>{t.sessions.upcoming}</CardTitle>
              </CardHeader>
              <CardContent>
                {upcomingSessions.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">{t.sessions.noSessions}</p>
                ) : (
                  <div className="space-y-4">
                    {upcomingSessions.slice(0, 5).map((session) => (
                      <div key={session.id} className="flex items-center gap-4 p-4 rounded-lg border">
                        <Avatar>
                          <AvatarImage src={session.user_profile?.avatar_url || undefined} />
                          <AvatarFallback>{session.user_profile?.full_name?.charAt(0) || "U"}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-medium">{session.user_profile?.full_name || "User"}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            {getSessionIcon(session.session_type)}
                            <span>{getDateLabel(session.scheduled_date)}</span>
                            <span>•</span>
                            <span>{session.scheduled_time}</span>
                          </div>
                        </div>
                        {getStatusBadge(session.status)}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sessions Tab */}
          <TabsContent value="sessions">
            <Tabs defaultValue="upcoming">
              <TabsList>
                <TabsTrigger value="upcoming">{t.sessions.upcoming} ({upcomingSessions.length})</TabsTrigger>
                <TabsTrigger value="past">{t.sessions.past} ({pastSessions.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming" className="space-y-4 mt-4">
                {upcomingSessions.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      {t.sessions.noSessions}
                    </CardContent>
                  </Card>
                ) : (
                  upcomingSessions.map((session) => (
                    <SessionCard 
                      key={session.id}
                      session={session}
                      t={t}
                      language={language}
                      onStatusUpdate={updateSessionStatus}
                      onSaveNotes={saveConsultantNotes}
                      getSessionIcon={getSessionIcon}
                      getStatusBadge={getStatusBadge}
                      getDateLabel={getDateLabel}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="past" className="space-y-4 mt-4">
                {pastSessions.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      {t.sessions.noSessions}
                    </CardContent>
                  </Card>
                ) : (
                  pastSessions.map((session) => (
                    <SessionCard 
                      key={session.id}
                      session={session}
                      t={t}
                      language={language}
                      onStatusUpdate={updateSessionStatus}
                      onSaveNotes={saveConsultantNotes}
                      getSessionIcon={getSessionIcon}
                      getStatusBadge={getStatusBadge}
                      getDateLabel={getDateLabel}
                      isPast
                    />
                  ))
                )}
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* Availability Tab */}
          <TabsContent value="availability">
            <Card>
              <CardHeader>
                <CardTitle>{t.availability.title}</CardTitle>
                <CardDescription>
                  <div className="flex items-center gap-2 mt-2">
                    <Switch 
                      checked={consultantProfile.is_active}
                      onCheckedChange={async (checked) => {
                        await supabase
                          .from("consultants")
                          .update({ is_active: checked })
                          .eq("id", consultantProfile.id);
                        fetchConsultantData();
                      }}
                    />
                    <Label>{t.availability.pauseBookings}</Label>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                    const dayAvail = availability.find(a => a.day_of_week === day);
                    return (
                      <div key={day} className="flex items-center gap-4 p-4 rounded-lg border">
                        <div className="w-24 font-medium">{t.availability.days[day]}</div>
                        {dayAvail ? (
                          <>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">{t.availability.from}</span>
                              <Badge variant="outline">{dayAvail.start_time}</Badge>
                              <span className="text-sm text-muted-foreground">{t.availability.to}</span>
                              <Badge variant="outline">{dayAvail.end_time}</Badge>
                            </div>
                            <div className="ms-auto flex items-center gap-2">
                              <Switch 
                                checked={dayAvail.is_available ?? true}
                                onCheckedChange={(checked) => toggleAvailability(dayAvail.id, checked)}
                              />
                              <Label className="text-sm">{t.availability.available}</Label>
                            </div>
                          </>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>{t.tabs.profile}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={consultantProfile.avatar_url || undefined} />
                    <AvatarFallback className="text-2xl">{consultantProfile.full_name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{consultantProfile.full_name}</h3>
                    <p className="text-primary">{consultantProfile.specialization}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span>{consultantProfile.rating}</span>
                      <span className="text-muted-foreground">({consultantProfile.total_reviews} reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground">{t.sessions.duration}</p>
                    <p className="font-semibold">{consultantProfile.session_duration_minutes} {t.minutes}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground">{language === "ar" ? "سنوات الخبرة" : "Experience"}</p>
                    <p className="font-semibold">{consultantProfile.years_of_experience}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 col-span-2">
                    <p className="text-sm text-muted-foreground">{language === "ar" ? "أنواع الجلسات" : "Session Types"}</p>
                    <div className="flex gap-2 mt-1">
                      {consultantProfile.session_types?.map(type => (
                        <Badge key={type} variant="secondary">
                          {getSessionIcon(type)}
                          <span className="ms-1">{t.sessionTypes[type as keyof typeof t.sessionTypes]}</span>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">{language === "ar" ? "نبذة" : "Bio"}</p>
                  <p className="text-foreground">
                    {language === "ar" ? consultantProfile.bio_ar || consultantProfile.bio : consultantProfile.bio}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Session Card Component
interface SessionCardProps {
  session: Consultation;
  t: any;
  language: string;
  onStatusUpdate: (id: string, status: string) => void;
  onSaveNotes: (id: string, notes: string) => void;
  getSessionIcon: (type: string) => JSX.Element;
  getStatusBadge: (status: string) => JSX.Element;
  getDateLabel: (date: string) => string;
  isPast?: boolean;
}

const SessionCard = ({ 
  session, t, language, onStatusUpdate, onSaveNotes,
  getSessionIcon, getStatusBadge, getDateLabel, isPast 
}: SessionCardProps) => {
  const [notes, setNotes] = useState(session.consultant_notes || "");
  const [showNotes, setShowNotes] = useState(false);

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={session.user_profile?.avatar_url || undefined} />
            <AvatarFallback>{session.user_profile?.full_name?.charAt(0) || "U"}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <p className="font-semibold">{session.user_profile?.full_name || "User"}</p>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                {getSessionIcon(session.session_type)}
                {t.sessionTypes[session.session_type as keyof typeof t.sessionTypes]}
              </span>
              <span>•</span>
              <span>{getDateLabel(session.scheduled_date)}</span>
              <span>•</span>
              <span>{session.scheduled_time}</span>
              <span>•</span>
              <span>{session.duration_minutes || 30} {t.minutes}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {getStatusBadge(session.status)}
            <Badge variant="outline">{session.amount?.toLocaleString()} {t.currency}</Badge>
          </div>
        </div>

        {session.user_notes && (
          <div className="mt-4 p-3 rounded-lg bg-muted/50">
            <p className="text-sm text-muted-foreground">{language === "ar" ? "ملاحظات المستفيد:" : "Client notes:"}</p>
            <p className="text-sm">{session.user_notes}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mt-4">
          {!isPast && session.status === 'confirmed' && (
            <Button 
              size="sm" 
              onClick={() => onStatusUpdate(session.id, 'in_progress')}
              className="gap-1"
            >
              <PlayCircle className="h-4 w-4" />
              {t.sessions.startSession}
            </Button>
          )}
          {session.status === 'in_progress' && (
            <Button 
              size="sm" 
              variant="secondary"
              onClick={() => onStatusUpdate(session.id, 'completed')}
              className="gap-1"
            >
              <StopCircle className="h-4 w-4" />
              {t.sessions.endSession}
            </Button>
          )}
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => setShowNotes(!showNotes)}
            className="gap-1"
          >
            <FileText className="h-4 w-4" />
            {t.sessions.notes}
          </Button>
        </div>

        {showNotes && (
          <div className="mt-4 space-y-2">
            <Textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.sessions.addNotes}
              rows={3}
            />
            <Button 
              size="sm"
              onClick={() => {
                onSaveNotes(session.id, notes);
                setShowNotes(false);
              }}
            >
              {t.sessions.saveNotes}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ConsultantDashboard;
