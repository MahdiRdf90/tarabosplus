import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { 
  MessageSquare, Video, Phone, Loader2, Calendar, DollarSign, Bot
} from "lucide-react";
import { format } from "date-fns";
import { ar, enUS } from "date-fns/locale";

interface PaidConsultation {
  id: string;
  user_id: string;
  consultant_id: string;
  scheduled_date: string;
  scheduled_time: string;
  session_type: string;
  duration_minutes: number;
  amount: number;
  status: string;
  payment_status: string;
  created_at: string;
}

interface AIConsultation {
  id: string;
  user_id: string;
  question: string;
  answer: string | null;
  category: string;
  created_at: string;
}

export default function AdminConsultationsTab() {
  const { language } = useLanguage();
  const [paidConsultations, setPaidConsultations] = useState<PaidConsultation[]>([]);
  const [aiConsultations, setAIConsultations] = useState<AIConsultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPaid: 0,
    completedPaid: 0,
    totalAI: 0,
    todayAI: 0,
    revenue: 0
  });

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      // Fetch paid consultations
      const { data: paidData, error: paidError } = await supabase
        .from("paid_consultations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (paidError) throw paidError;
      setPaidConsultations(paidData || []);

      // Fetch AI consultations
      const { data: aiData, error: aiError } = await supabase
        .from("ai_consultations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (aiError) throw aiError;
      setAIConsultations(aiData || []);

      // Calculate stats
      const today = new Date().toISOString().split('T')[0];
      const todayAI = aiData?.filter(c => c.created_at.startsWith(today)).length || 0;
      const completedPaid = paidData?.filter(c => c.status === 'completed').length || 0;
      const revenue = paidData
        ?.filter(c => c.payment_status === 'completed')
        .reduce((sum, c) => sum + c.amount, 0) || 0;

      setStats({
        totalPaid: paidData?.length || 0,
        completedPaid,
        totalAI: aiData?.length || 0,
        todayAI,
        revenue
      });
    } catch (error) {
      console.error("Error fetching consultations:", error);
    } finally {
      setLoading(false);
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
    const labels: Record<string, { ar: string; en: string }> = {
      pending: { ar: "قيد الانتظار", en: "Pending" },
      confirmed: { ar: "مؤكدة", en: "Confirmed" },
      in_progress: { ar: "جارية", en: "In Progress" },
      completed: { ar: "مكتملة", en: "Completed" },
      cancelled: { ar: "ملغاة", en: "Cancelled" }
    };
    return (
      <Badge variant={variants[status] || "outline"}>
        {labels[status]?.[language] || status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.revenue.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">
                  {language === "ar" ? "إيرادات الاستشارات" : "Consultation Revenue"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/30">
                <Calendar className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalPaid}</p>
                <p className="text-sm text-muted-foreground">
                  {language === "ar" ? "استشارات مدفوعة" : "Paid Consultations"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-purple-100 dark:bg-purple-900/30">
                <Bot className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalAI}</p>
                <p className="text-sm text-muted-foreground">
                  {language === "ar" ? "استشارات الذكاء الاصطناعي" : "AI Consultations"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/30">
                <MessageSquare className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.todayAI}</p>
                <p className="text-sm text-muted-foreground">
                  {language === "ar" ? "استشارات اليوم" : "Today's AI Queries"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Consultations Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>{language === "ar" ? "إدارة الاستشارات" : "Manage Consultations"}</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="paid">
            <TabsList>
              <TabsTrigger value="paid" className="gap-1">
                <DollarSign className="h-4 w-4" />
                {language === "ar" ? "المدفوعة" : "Paid"} ({stats.totalPaid})
              </TabsTrigger>
              <TabsTrigger value="ai" className="gap-1">
                <Bot className="h-4 w-4" />
                {language === "ar" ? "الذكاء الاصطناعي" : "AI"} ({stats.totalAI})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="paid" className="mt-4">
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "ar" ? "التاريخ" : "Date"}</TableHead>
                      <TableHead>{language === "ar" ? "الوقت" : "Time"}</TableHead>
                      <TableHead>{language === "ar" ? "النوع" : "Type"}</TableHead>
                      <TableHead>{language === "ar" ? "المدة" : "Duration"}</TableHead>
                      <TableHead>{language === "ar" ? "المبلغ" : "Amount"}</TableHead>
                      <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                      <TableHead>{language === "ar" ? "الدفع" : "Payment"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paidConsultations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          {language === "ar" ? "لا توجد استشارات" : "No consultations"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      paidConsultations.slice(0, 20).map((consultation) => (
                        <TableRow key={consultation.id}>
                          <TableCell>
                            {format(new Date(consultation.scheduled_date), "PPP", {
                              locale: language === "ar" ? ar : enUS
                            })}
                          </TableCell>
                          <TableCell>{consultation.scheduled_time}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              {getSessionIcon(consultation.session_type)}
                              <span className="capitalize">{consultation.session_type}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            {consultation.duration_minutes} {language === "ar" ? "دقيقة" : "min"}
                          </TableCell>
                          <TableCell>
                            {consultation.amount.toLocaleString()} {language === "ar" ? "د.ج" : "DZD"}
                          </TableCell>
                          <TableCell>{getStatusBadge(consultation.status)}</TableCell>
                          <TableCell>
                            <Badge variant={consultation.payment_status === 'completed' ? "default" : "secondary"}>
                              {consultation.payment_status === 'completed' 
                                ? (language === "ar" ? "مدفوع" : "Paid")
                                : (language === "ar" ? "معلق" : "Pending")
                              }
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="ai" className="mt-4">
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "ar" ? "التاريخ" : "Date"}</TableHead>
                      <TableHead>{language === "ar" ? "الفئة" : "Category"}</TableHead>
                      <TableHead className="max-w-xs">{language === "ar" ? "السؤال" : "Question"}</TableHead>
                      <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {aiConsultations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                          {language === "ar" ? "لا توجد استشارات" : "No consultations"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      aiConsultations.slice(0, 20).map((consultation) => (
                        <TableRow key={consultation.id}>
                          <TableCell>
                            {format(new Date(consultation.created_at), "PPP", {
                              locale: language === "ar" ? ar : enUS
                            })}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{consultation.category}</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">
                            {consultation.question}
                          </TableCell>
                          <TableCell>
                            <Badge variant={consultation.answer ? "default" : "secondary"}>
                              {consultation.answer 
                                ? (language === "ar" ? "تم الرد" : "Answered")
                                : (language === "ar" ? "قيد المعالجة" : "Processing")
                              }
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
