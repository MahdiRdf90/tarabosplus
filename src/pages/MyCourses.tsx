import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Calendar, Clock, Download, Trophy, CheckCircle2, PlayCircle, FileText, Award } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import AnimatedSection from "@/components/shared/AnimatedSection";
import InvoicePDF from "@/components/payment/InvoicePDF";
import CourseCertificatePDF from "@/components/certificate/CourseCertificatePDF";
import { useNavigate } from "react-router-dom";

interface Enrollment {
  id: string;
  course_id: string;
  course_title: string;
  amount: number;
  payment_status: string;
  payment_method: string;
  transaction_id: string;
  enrolled_at: string;
  completed_at: string | null;
}

export default function MyCourses() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState<Enrollment | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<Enrollment | null>(null);
  const [userProfile, setUserProfile] = useState<{ full_name: string; email: string } | null>(null);

  useEffect(() => {
    document.title = language === 'ar' ? "دوراتي" : "My Courses";
  }, [language]);

  useEffect(() => {
    if (user) {
      fetchEnrollments();
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('user_id', user.id)
      .maybeSingle();
    if (data) {
      setUserProfile(data);
    }
  };

  const fetchEnrollments = async () => {
    if (!user) return;
    
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile) return;

      const { data, error } = await supabase
        .from('course_enrollments')
        .select('*')
        .eq('user_id', profile.id)
        .order('enrolled_at', { ascending: false });

      if (error) throw error;
      setEnrollments(data || []);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mock progress data
  const getProgress = (courseId: string) => {
    const progressMap: Record<string, number> = {
      '1': 75,
      '2': 30,
      '3': 100,
      '4': 50,
      '5': 0,
      '6': 85
    };
    return progressMap[courseId] || Math.floor(Math.random() * 100);
  };

  const activeEnrollments = enrollments.filter(e => !e.completed_at);
  const completedEnrollments = enrollments.filter(e => e.completed_at);

  if (!user) {
    return (
      <section className="container mx-auto pt-6 px-4">
        <Card className="p-8 text-center">
          <BookOpen className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">
            {language === 'ar' ? 'يجب تسجيل الدخول' : 'Login Required'}
          </h2>
          <p className="text-muted-foreground mb-4">
            {language === 'ar' 
              ? 'يرجى تسجيل الدخول لعرض دوراتك' 
              : 'Please login to view your courses'}
          </p>
          <Button onClick={() => navigate('/auth')}>
            {language === 'ar' ? 'تسجيل الدخول' : 'Login'}
          </Button>
        </Card>
      </section>
    );
  }

  return (
    <section className="container mx-auto pt-6 px-4 pb-8">
      {/* Header */}
      <AnimatedSection animation="fade-up" className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <BookOpen className="text-primary" />
              {language === 'ar' ? 'دوراتي' : 'My Courses'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'ar' 
                ? `لديك ${enrollments.length} دورة مسجلة` 
                : `You have ${enrollments.length} enrolled courses`}
            </p>
          </div>
          <Button onClick={() => navigate('/courses')}>
            {language === 'ar' ? 'استكشف المزيد' : 'Explore More'}
          </Button>
        </div>
      </AnimatedSection>

      {/* Stats Cards */}
      <AnimatedSection animation="fade-up" delay={0.1} className="mb-8">
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-full">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{activeEnrollments.length}</p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'ar' ? 'دورات نشطة' : 'Active Courses'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-green-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500/10 rounded-full">
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completedEnrollments.length}</p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'ar' ? 'دورات مكتملة' : 'Completed'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-yellow-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-500/10 rounded-full">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completedEnrollments.length * 50}</p>
                  <p className="text-sm text-muted-foreground">
                    {language === 'ar' ? 'نقاط مكتسبة' : 'Points Earned'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </AnimatedSection>

      {/* Courses Tabs */}
      <AnimatedSection animation="fade-up" delay={0.2}>
        <Tabs defaultValue="active">
          <TabsList className="mb-4">
            <TabsTrigger value="active">
              {language === 'ar' ? 'الدورات النشطة' : 'Active Courses'}
            </TabsTrigger>
            <TabsTrigger value="completed">
              {language === 'ar' ? 'المكتملة' : 'Completed'}
            </TabsTrigger>
            <TabsTrigger value="all">
              {language === 'ar' ? 'الكل' : 'All'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              </div>
            ) : activeEnrollments.length === 0 ? (
              <Card className="p-8 text-center">
                <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {language === 'ar' ? 'لا توجد دورات نشطة' : 'No active courses'}
                </p>
                <Button className="mt-4" onClick={() => navigate('/courses')}>
                  {language === 'ar' ? 'تصفح الدورات' : 'Browse Courses'}
                </Button>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {activeEnrollments.map((enrollment, index) => {
                  const progress = getProgress(enrollment.course_id);
                  return (
                    <AnimatedSection key={enrollment.id} animation="scale" delay={0.1 * index}>
                      <Card className="h-full">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center justify-between">
                            {enrollment.course_title}
                            <Badge variant="secondary">
                              {progress}%
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <Progress value={progress} className="h-2" />
                          
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {language === 'ar' ? 'تاريخ التسجيل:' : 'Enrolled:'}{' '}
                              {new Date(enrollment.enrolled_at).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')}
                            </span>
                          </div>
                          
                          <div className="flex gap-2">
                            <Button size="sm" className="flex-1">
                              <PlayCircle className="w-4 h-4 mx-1" />
                              {language === 'ar' ? 'متابعة' : 'Continue'}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => setSelectedInvoice(enrollment)}
                            >
                              <FileText className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </AnimatedSection>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {completedEnrollments.length === 0 ? (
              <Card className="p-8 text-center">
                <Trophy className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {language === 'ar' ? 'لم تكمل أي دورة بعد' : 'No completed courses yet'}
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {completedEnrollments.map((enrollment) => (
                  <Card key={enrollment.id} className="h-full border-green-500/20">
                    <CardHeader>
                      <CardTitle className="text-base flex items-center justify-between">
                        {enrollment.course_title}
                        <Badge className="bg-green-500">
                          <CheckCircle2 className="w-3 h-3 mx-1" />
                          {language === 'ar' ? 'مكتملة' : 'Completed'}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Progress value={100} className="h-2" />
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="default" 
                          className="flex-1"
                          onClick={() => setSelectedCertificate(enrollment)}
                        >
                          <Award className="w-4 h-4 mx-1" />
                          {language === 'ar' ? 'تحميل الشهادة' : 'Download Certificate'}
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setSelectedInvoice(enrollment)}
                        >
                          <FileText className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="all">
            {enrollments.length === 0 ? (
              <Card className="p-8 text-center">
                <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {language === 'ar' ? 'لم تسجل في أي دورة بعد' : 'You have not enrolled in any course yet'}
                </p>
                <Button className="mt-4" onClick={() => navigate('/courses')}>
                  {language === 'ar' ? 'تصفح الدورات' : 'Browse Courses'}
                </Button>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {enrollments.map((enrollment, index) => {
                  const progress = enrollment.completed_at ? 100 : getProgress(enrollment.course_id);
                  return (
                    <AnimatedSection key={enrollment.id} animation="scale" delay={0.05 * index}>
                      <Card className={`h-full ${enrollment.completed_at ? 'border-green-500/20' : ''}`}>
                        <CardHeader>
                          <CardTitle className="text-base flex items-center justify-between">
                            {enrollment.course_title}
                            <Badge variant={enrollment.completed_at ? 'default' : 'secondary'}>
                              {enrollment.completed_at 
                                ? (language === 'ar' ? 'مكتملة' : 'Completed')
                                : `${progress}%`}
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <Progress value={progress} className="h-2" />
                          
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span>
                              {enrollment.amount} {language === 'ar' ? 'دج' : 'DZD'}
                            </span>
                          </div>
                          
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="w-full"
                            onClick={() => setSelectedInvoice(enrollment)}
                          >
                            <Download className="w-4 h-4 mx-1" />
                            {language === 'ar' ? 'تحميل الفاتورة' : 'Download Invoice'}
                          </Button>
                        </CardContent>
                      </Card>
                    </AnimatedSection>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </AnimatedSection>

      {/* Invoice Modal */}
      <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {language === 'ar' ? 'فاتورة الدفع' : 'Payment Invoice'}
            </DialogTitle>
          </DialogHeader>
          {selectedInvoice && userProfile && (
            <InvoicePDF
              data={{
                transactionId: selectedInvoice.transaction_id || `TXN-${selectedInvoice.id.slice(0, 8)}`,
                courseTitle: selectedInvoice.course_title,
                amount: selectedInvoice.amount,
                paymentMethod: selectedInvoice.payment_method || 'card',
                paymentDate: selectedInvoice.enrolled_at,
                studentName: userProfile.full_name || 'N/A',
                studentEmail: userProfile.email || 'N/A'
              }}
              onClose={() => setSelectedInvoice(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Certificate Modal */}
      <Dialog open={!!selectedCertificate} onOpenChange={() => setSelectedCertificate(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {language === 'ar' ? 'شهادة إتمام الدورة' : 'Course Completion Certificate'}
            </DialogTitle>
          </DialogHeader>
          {selectedCertificate && userProfile && (
            <CourseCertificatePDF
              data={{
                studentName: userProfile.full_name || 'N/A',
                courseTitle: selectedCertificate.course_title,
                completionDate: selectedCertificate.completed_at || new Date().toISOString(),
                certificateId: `CERT-${selectedCertificate.id.slice(0, 8).toUpperCase()}`
              }}
              onClose={() => setSelectedCertificate(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
