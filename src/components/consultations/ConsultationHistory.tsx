import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Bot, UserCheck, Calendar, Clock, Lock, MessageSquare, Video, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";

interface AIConsultation {
  id: string;
  question: string;
  answer: string;
  category: string;
  created_at: string;
}

interface PaidConsultation {
  id: string;
  scheduled_date: string;
  scheduled_time: string;
  session_type: string;
  status: string;
  payment_status: string;
  amount: number;
  consultant_notes: string | null;
  created_at: string;
  consultants: {
    full_name: string;
    full_name_ar: string | null;
    specialization: string;
    specialization_ar: string | null;
  };
}

const ConsultationHistory = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [aiConsultations, setAiConsultations] = useState<AIConsultation[]>([]);
  const [paidConsultations, setPaidConsultations] = useState<PaidConsultation[]>([]);
  const [loading, setLoading] = useState(true);

  const content = {
    ar: {
      title: "سجل الاستشارات",
      aiTab: "استشارات AI",
      paidTab: "استشارات مدفوعة",
      noAiConsultations: "لم تقم بأي استشارة AI حتى الآن",
      noPaidConsultations: "لم تقم بأي استشارة مدفوعة حتى الآن",
      categories: {
        career_guidance: "التوجيه المهني",
        specialization: "اختيار التخصص",
        cv_improvement: "تحسين السيرة الذاتية",
        internship_suggestion: "اقتراح تربص",
      },
      status: {
        pending: "قيد الانتظار",
        confirmed: "مؤكد",
        completed: "مكتمل",
        cancelled: "ملغي",
      },
      sessionTypes: {
        chat: "محادثة كتابية",
        voice: "مكالمة صوتية",
        video: "مكالمة فيديو",
      },
      currency: "د.ج",
      consultantNotes: "ملاحظات المستشار",
      loginRequired: "يجب تسجيل الدخول لعرض السجل",
      login: "تسجيل الدخول",
    },
    en: {
      title: "Consultation History",
      aiTab: "AI Consultations",
      paidTab: "Paid Consultations",
      noAiConsultations: "You haven't made any AI consultations yet",
      noPaidConsultations: "You haven't made any paid consultations yet",
      categories: {
        career_guidance: "Career Guidance",
        specialization: "Choosing Specialization",
        cv_improvement: "CV Improvement",
        internship_suggestion: "Internship Suggestion",
      },
      status: {
        pending: "Pending",
        confirmed: "Confirmed",
        completed: "Completed",
        cancelled: "Cancelled",
      },
      sessionTypes: {
        chat: "Text Chat",
        voice: "Voice Call",
        video: "Video Call",
      },
      currency: "DZD",
      consultantNotes: "Consultant Notes",
      loginRequired: "Login required to view history",
      login: "Login",
    },
  };

  const t = content[language];

  useEffect(() => {
    if (user) {
      fetchConsultations();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchConsultations = async () => {
    try {
      const [aiResult, paidResult] = await Promise.all([
        supabase
          .from("ai_consultations")
          .select("*")
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("paid_consultations")
          .select(`
            *,
            consultants (
              full_name,
              full_name_ar,
              specialization,
              specialization_ar
            )
          `)
          .eq("user_id", user!.id)
          .order("created_at", { ascending: false }),
      ]);

      if (aiResult.data) setAiConsultations(aiResult.data);
      if (paidResult.data) setPaidConsultations(paidResult.data as any);
    } catch (error) {
      console.error("Error fetching consultations:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-600 border-green-500/20";
      case "confirmed":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20";
      case "cancelled":
        return "bg-red-500/10 text-red-600 border-red-500/20";
      default:
        return "bg-yellow-500/10 text-yellow-600 border-yellow-500/20";
    }
  };

  const getSessionIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-4 w-4" />;
      case "voice":
        return <Phone className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  if (!user) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
          <Lock className="h-16 w-16 text-muted-foreground" />
          <p className="text-lg text-muted-foreground">{t.loginRequired}</p>
          <Button onClick={() => navigate("/auth")}>{t.login}</Button>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-muted rounded w-3/4 mb-2" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-center">{t.title}</h2>

      <Tabs defaultValue="ai" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="ai" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            {t.aiTab}
          </TabsTrigger>
          <TabsTrigger value="paid" className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            {t.paidTab}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ai" className="space-y-4 mt-4">
          {aiConsultations.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Bot className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">{t.noAiConsultations}</p>
              </CardContent>
            </Card>
          ) : (
            aiConsultations.map((consultation) => (
              <Card key={consultation.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">
                      {t.categories[consultation.category as keyof typeof t.categories] || consultation.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(consultation.created_at), "PPp", {
                        locale: language === "ar" ? ar : enUS,
                      })}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      {language === "ar" ? "السؤال:" : "Question:"}
                    </p>
                    <p className="text-foreground">{consultation.question}</p>
                  </div>
                  {consultation.answer && (
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <p className="text-sm font-medium text-primary mb-1">
                        {language === "ar" ? "الإجابة:" : "Answer:"}
                      </p>
                      <p className="text-sm whitespace-pre-wrap">{consultation.answer}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="paid" className="space-y-4 mt-4">
          {paidConsultations.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <UserCheck className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">{t.noPaidConsultations}</p>
              </CardContent>
            </Card>
          ) : (
            paidConsultations.map((consultation) => (
              <Card key={consultation.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold">
                        {language === "ar"
                          ? consultation.consultants.full_name_ar || consultation.consultants.full_name
                          : consultation.consultants.full_name}
                      </h3>
                      <p className="text-sm text-primary">
                        {language === "ar"
                          ? consultation.consultants.specialization_ar || consultation.consultants.specialization
                          : consultation.consultants.specialization}
                      </p>
                    </div>
                    <Badge className={getStatusColor(consultation.status)}>
                      {t.status[consultation.status as keyof typeof t.status] || consultation.status}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(consultation.scheduled_date), "PP", {
                        locale: language === "ar" ? ar : enUS,
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {consultation.scheduled_time}
                    </div>
                    <div className="flex items-center gap-1">
                      {getSessionIcon(consultation.session_type)}
                      {t.sessionTypes[consultation.session_type as keyof typeof t.sessionTypes]}
                    </div>
                  </div>

                  {consultation.consultant_notes && (
                    <div className="mt-4 p-3 rounded-lg bg-muted/50">
                      <p className="text-sm font-medium mb-1">{t.consultantNotes}:</p>
                      <p className="text-sm">{consultation.consultant_notes}</p>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t flex justify-between items-center">
                    <span className="font-bold text-primary">
                      {consultation.amount.toLocaleString()} {t.currency}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ConsultationHistory;
