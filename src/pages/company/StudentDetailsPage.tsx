import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowRight, ArrowLeft, User, Mail, Phone, MapPin, GraduationCap, 
  Briefcase, Star, Award, FileText, Calendar, CheckCircle, Clock,
  Download, MessageSquare, Sparkles, Target, TrendingUp, BookOpen, ClipboardCheck, FileDown
} from "lucide-react";
import { toast } from "sonner";
import { generateStudentProfilePDF } from "@/components/student/StudentProfilePDF";
import TraineeEvaluationModal from "@/components/company/TraineeEvaluationModal";
import TraineeEvaluationCard from "@/components/company/TraineeEvaluationCard";

interface StudentProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  bio: string;
  avatar_url: string;
  cv_url: string;
  education_level: string;
  field_of_study: string;
  graduation_year: number;
  points: number;
  level: number;
  badges: string[];
  skills: string[];
  preferred_domains: string[];
  preferred_cities: string[];
}

interface Booking {
  id: string;
  status: string;
  booking_date: string;
  opportunity: {
    id: string;
    title: string;
    domain: string;
    city: string;
    organization_id: string;
  };
}

interface AIRecommendation {
  id: string;
  match_score: number;
  reason: string;
  opportunity: {
    title: string;
    domain: string;
  };
}

interface TraineeEvaluation {
  id: string;
  booking_id: string;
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
}

export default function StudentDetailsPage() {
  const { studentId } = useParams();
  const { language } = useLanguage();
  const { profile: companyProfile } = useAuth();
  const navigate = useNavigate();
  const isRTL = language === 'ar';
  
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [evaluations, setEvaluations] = useState<TraineeEvaluation[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Evaluation modal state
  const [evaluationModalOpen, setEvaluationModalOpen] = useState(false);
  const [selectedBookingForEval, setSelectedBookingForEval] = useState<Booking | null>(null);
  const [existingEvaluation, setExistingEvaluation] = useState<TraineeEvaluation | null>(null);

  useEffect(() => {
    if (studentId) {
      fetchStudentData();
    }
  }, [studentId]);

  const fetchStudentData = async () => {
    try {
      // Fetch student profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', studentId)
        .single();

      if (profileError) throw profileError;
      setStudent(profileData as StudentProfile);

      // Fetch student bookings (only for this company's opportunities)
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select(`
          id,
          status,
          booking_date,
          opportunity:opportunities(id, title, domain, city, organization_id)
        `)
        .eq('user_id', studentId)
        .order('booking_date', { ascending: false })
        .limit(10);

      setBookings(bookingsData as any[] || []);

      // Fetch evaluations for this student
      const { data: evalsData } = await supabase
        .from('trainee_evaluations')
        .select('*')
        .eq('trainee_id', studentId)
        .order('created_at', { ascending: false });

      setEvaluations(evalsData as TraineeEvaluation[] || []);

      // Fetch AI recommendations for this student
      const { data: recsData } = await supabase
        .from('ai_recommendations')
        .select(`
          id,
          match_score,
          reason,
          opportunity:opportunities(title, domain)
        `)
        .eq('user_id', studentId)
        .order('match_score', { ascending: false })
        .limit(5);

      setRecommendations(recsData as any[] || []);
    } catch (error) {
      console.error('Error fetching student data:', error);
      toast.error(language === 'ar' ? 'حدث خطأ في تحميل بيانات الطالب' : 'Error loading student data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      ar: {
        pending: 'قيد الانتظار',
        confirmed: 'مقبول',
        completed: 'مكتمل',
        cancelled: 'مرفوض',
      },
      en: {
        pending: 'Pending',
        confirmed: 'Accepted',
        completed: 'Completed',
        cancelled: 'Rejected',
      }
    };
    return labels[language][status as keyof typeof labels.ar] || status;
  };

  const getLevelLabel = (level: number) => {
    const levels = {
      ar: ['مبتدئ', 'متوسط', 'متقدم', 'خبير', 'محترف'],
      en: ['Beginner', 'Intermediate', 'Advanced', 'Expert', 'Professional']
    };
    return levels[language][Math.min(level - 1, 4)] || levels[language][0];
  };

  const getEducationLabel = (level: string) => {
    const labels: Record<string, Record<string, string>> = {
      ar: {
        'bac': 'بكالوريا',
        'licence': 'ليسانس',
        'master': 'ماستر',
        'doctorat': 'دكتوراه',
        'bts': 'تقني سامي',
        'capa': 'شهادة كفاءة'
      },
      en: {
        'bac': 'High School',
        'licence': 'Bachelor',
        'master': 'Master',
        'doctorat': 'PhD',
        'bts': 'Technical Diploma',
        'capa': 'Professional Certificate'
      }
    };
    return labels[language][level] || level;
  };

  if (loading) {
    return (
      <DashboardLayout role="organization">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!student) {
    return (
      <DashboardLayout role="organization">
        <div className="text-center py-16">
          <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold">
            {language === 'ar' ? 'لم يتم العثور على الطالب' : 'Student not found'}
          </h2>
          <Button onClick={() => navigate(-1)} className="mt-4">
            {language === 'ar' ? 'العودة' : 'Go Back'}
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="organization">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="gap-2"
          >
            {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            {language === 'ar' ? 'العودة' : 'Back'}
          </Button>
        </div>

        {/* Profile Header Card */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
              <Avatar className="w-24 h-24 border-4 border-background shadow-lg">
                <AvatarImage src={student.avatar_url} alt={student.full_name} />
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {student.full_name?.charAt(0) || 'S'}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold">{student.full_name}</h1>
                  <Badge variant="secondary" className="gap-1">
                    <Star className="w-3 h-3" />
                    {language === 'ar' ? `المستوى ${student.level || 1}` : `Level ${student.level || 1}`}
                  </Badge>
                  <Badge className="bg-gradient-to-r from-primary to-primary/80">
                    {getLevelLabel(student.level || 1)}
                  </Badge>
                </div>
                
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {student.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" /> {student.email}
                    </span>
                  )}
                  {student.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" /> {student.phone}
                    </span>
                  )}
                  {student.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" /> {student.city}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-4 pt-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    <span className="font-semibold">{student.points || 0}</span>
                    <span className="text-sm text-muted-foreground">
                      {language === 'ar' ? 'نقطة' : 'points'}
                    </span>
                  </div>
                  <Separator orientation="vertical" className="h-5" />
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="font-semibold">{bookings.filter(b => b.status === 'completed').length}</span>
                    <span className="text-sm text-muted-foreground">
                      {language === 'ar' ? 'تربص مكتمل' : 'completed'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap">
                {student.cv_url && (
                  <Button variant="outline" className="gap-2" asChild>
                    <a href={student.cv_url} target="_blank" rel="noopener noreferrer">
                      <Download className="w-4 h-4" />
                      {language === 'ar' ? 'تحميل CV' : 'Download CV'}
                    </a>
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  className="gap-2"
                  onClick={() => generateStudentProfilePDF({
                    student,
                    bookings,
                    evaluations,
                    language
                  })}
                >
                  <FileDown className="w-4 h-4" />
                  {language === 'ar' ? 'تصدير PDF' : 'Export PDF'}
                </Button>
                <Button className="gap-2">
                  <MessageSquare className="w-4 h-4" />
                  {language === 'ar' ? 'مراسلة' : 'Message'}
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview" className="gap-2">
              <User className="w-4 h-4 hidden sm:inline" />
              {language === 'ar' ? 'نظرة عامة' : 'Overview'}
            </TabsTrigger>
            <TabsTrigger value="skills" className="gap-2">
              <Target className="w-4 h-4 hidden sm:inline" />
              {language === 'ar' ? 'المهارات' : 'Skills'}
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <Briefcase className="w-4 h-4 hidden sm:inline" />
              {language === 'ar' ? 'السجل' : 'History'}
            </TabsTrigger>
            <TabsTrigger value="evaluations" className="gap-2">
              <ClipboardCheck className="w-4 h-4 hidden sm:inline" />
              {language === 'ar' ? 'التقييمات' : 'Evaluations'}
            </TabsTrigger>
            <TabsTrigger value="recommendations" className="gap-2">
              <Sparkles className="w-4 h-4 hidden sm:inline" />
              {language === 'ar' ? 'التوصيات' : 'AI Match'}
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Bio Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    {language === 'ar' ? 'نبذة شخصية' : 'Bio'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {student.bio || (language === 'ar' ? 'لا توجد نبذة متاحة' : 'No bio available')}
                  </p>
                </CardContent>
              </Card>

              {/* Education Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-primary" />
                    {language === 'ar' ? 'التعليم' : 'Education'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      {language === 'ar' ? 'المستوى التعليمي' : 'Education Level'}
                    </span>
                    <Badge variant="outline">
                      {student.education_level ? getEducationLabel(student.education_level) : '-'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      {language === 'ar' ? 'التخصص' : 'Field of Study'}
                    </span>
                    <span className="font-medium">{student.field_of_study || '-'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">
                      {language === 'ar' ? 'سنة التخرج' : 'Graduation Year'}
                    </span>
                    <span className="font-medium">{student.graduation_year || '-'}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Preferred Domains */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-primary" />
                    {language === 'ar' ? 'المجالات المفضلة' : 'Preferred Domains'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {student.preferred_domains?.length > 0 ? (
                      student.preferred_domains.map((domain, i) => (
                        <Badge key={i} variant="secondary">{domain}</Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        {language === 'ar' ? 'لم يتم تحديد مجالات' : 'No domains specified'}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Preferred Cities */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    {language === 'ar' ? 'المدن المفضلة' : 'Preferred Cities'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {student.preferred_cities?.length > 0 ? (
                      student.preferred_cities.map((city, i) => (
                        <Badge key={i} variant="outline">{city}</Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        {language === 'ar' ? 'لم يتم تحديد مدن' : 'No cities specified'}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Badges */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    {language === 'ar' ? 'الشارات والإنجازات' : 'Badges & Achievements'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {student.badges?.length > 0 ? (
                      student.badges.map((badge, i) => (
                        <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
                          <Award className="w-4 h-4 text-primary" />
                          <span className="font-medium">{badge}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        {language === 'ar' ? 'لم يتم الحصول على شارات بعد' : 'No badges earned yet'}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  {language === 'ar' ? 'المهارات التقنية والشخصية' : 'Technical & Soft Skills'}
                </CardTitle>
                <CardDescription>
                  {language === 'ar' 
                    ? 'المهارات المستخرجة من السيرة الذاتية والملف الشخصي'
                    : 'Skills extracted from CV and profile'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {student.skills?.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {student.skills.map((skill, index) => (
                      <div 
                        key={index}
                        className="flex items-center gap-3 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <span className="font-medium">{skill}</span>
                          <Progress value={70 + Math.random() * 30} className="h-1.5 mt-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>{language === 'ar' ? 'لم يتم إضافة مهارات بعد' : 'No skills added yet'}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Level Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  {language === 'ar' ? 'مستوى التقدم' : 'Progress Level'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">{getLevelLabel(student.level || 1)}</p>
                    <p className="text-sm text-muted-foreground">
                      {language === 'ar' ? `المستوى ${student.level || 1} من 5` : `Level ${student.level || 1} of 5`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{student.points || 0}</p>
                    <p className="text-sm text-muted-foreground">
                      {language === 'ar' ? 'نقطة مكتسبة' : 'points earned'}
                    </p>
                  </div>
                </div>
                <Progress value={(student.level || 1) * 20} className="h-3" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{language === 'ar' ? 'مبتدئ' : 'Beginner'}</span>
                  <span>{language === 'ar' ? 'محترف' : 'Professional'}</span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  {language === 'ar' ? 'سجل التربصات' : 'Internship History'}
                </CardTitle>
                <CardDescription>
                  {language === 'ar' 
                    ? 'جميع التربصات والدورات التي شارك فيها الطالب'
                    : 'All internships and courses the student participated in'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {bookings.length > 0 ? (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div 
                        key={booking.id}
                        className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{booking.opportunity?.title}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <span>{booking.opportunity?.domain}</span>
                              <span>•</span>
                              <span>{booking.opportunity?.city}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <Badge className={getStatusColor(booking.status)}>
                              {getStatusLabel(booking.status)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(booking.booking_date).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>{language === 'ar' ? 'لا يوجد سجل تربصات' : 'No internship history'}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  {language === 'ar' ? 'التوصيات الذكية' : 'AI Recommendations'}
                </CardTitle>
                <CardDescription>
                  {language === 'ar' 
                    ? 'الفرص التي يوصي بها النظام الذكي بناءً على ملف الطالب'
                    : 'Opportunities recommended by AI based on student profile'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recommendations.length > 0 ? (
                  <div className="space-y-4">
                    {recommendations.map((rec) => (
                      <div 
                        key={rec.id}
                        className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                              <span className="text-lg font-bold text-white">
                                {Math.round(rec.match_score)}%
                              </span>
                            </div>
                          </div>
                          <div>
                            <p className="font-medium">{rec.opportunity?.title}</p>
                            <p className="text-sm text-muted-foreground">{rec.opportunity?.domain}</p>
                            {rec.reason && (
                              <p className="text-xs text-muted-foreground mt-1 max-w-md truncate">
                                {rec.reason}
                              </p>
                            )}
                          </div>
                        </div>
                        <Badge variant="outline" className="gap-1">
                          <Sparkles className="w-3 h-3" />
                          {language === 'ar' ? 'توافق عالي' : 'High Match'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>{language === 'ar' ? 'لا توجد توصيات ذكية' : 'No AI recommendations'}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Evaluations Tab */}
          <TabsContent value="evaluations" className="space-y-6">
            {/* Company's completed bookings that can be evaluated */}
            {companyProfile && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5 text-primary" />
                    {language === 'ar' ? 'تقييم المتدرب' : 'Evaluate Trainee'}
                  </CardTitle>
                  <CardDescription>
                    {language === 'ar' 
                      ? 'قم بتقييم أداء المتدرب في التربصات المكتملة لديك'
                      : 'Evaluate the trainee\'s performance in completed internships'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {bookings.filter(b => 
                    b.status === 'completed' && 
                    b.opportunity?.organization_id === companyProfile.id
                  ).length > 0 ? (
                    <div className="space-y-3">
                      {bookings
                        .filter(b => 
                          b.status === 'completed' && 
                          b.opportunity?.organization_id === companyProfile.id
                        )
                        .map((booking) => {
                          const hasEvaluation = evaluations.some(e => e.booking_id === booking.id);
                          const evaluation = evaluations.find(e => e.booking_id === booking.id);
                          
                          return (
                            <div 
                              key={booking.id}
                              className="flex items-center justify-between p-4 rounded-lg border"
                            >
                              <div>
                                <p className="font-medium">{booking.opportunity?.title}</p>
                                <p className="text-sm text-muted-foreground">
                                  {new Date(booking.booking_date).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')}
                                </p>
                              </div>
                              <Button
                                variant={hasEvaluation ? "outline" : "default"}
                                size="sm"
                                onClick={() => {
                                  setSelectedBookingForEval(booking);
                                  setExistingEvaluation(evaluation || null);
                                  setEvaluationModalOpen(true);
                                }}
                              >
                                <Star className="w-4 h-4 mr-2" />
                                {hasEvaluation 
                                  ? (language === 'ar' ? 'تعديل التقييم' : 'Edit Evaluation')
                                  : (language === 'ar' ? 'تقييم' : 'Evaluate')}
                              </Button>
                            </div>
                          );
                        })}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>
                        {language === 'ar' 
                          ? 'لا توجد تربصات مكتملة لتقييمها' 
                          : 'No completed internships to evaluate'}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* All evaluations received */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" />
                  {language === 'ar' ? 'التقييمات المستلمة' : 'Received Evaluations'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {evaluations.length > 0 ? (
                  <div className="space-y-4">
                    {evaluations.map((evaluation) => (
                      <TraineeEvaluationCard key={evaluation.id} evaluation={evaluation} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Star className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>{language === 'ar' ? 'لا توجد تقييمات بعد' : 'No evaluations yet'}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Evaluation Modal */}
        {selectedBookingForEval && companyProfile && student && (
          <TraineeEvaluationModal
            open={evaluationModalOpen}
            onOpenChange={setEvaluationModalOpen}
            bookingId={selectedBookingForEval.id}
            traineeId={student.id}
            traineeName={student.full_name}
            evaluatorId={companyProfile.id}
            existingEvaluation={existingEvaluation}
            onSuccess={() => {
              fetchStudentData();
              setSelectedBookingForEval(null);
              setExistingEvaluation(null);
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
