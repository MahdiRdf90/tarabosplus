import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Bot, Clock, Send, Sparkles, Lock } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const AIConsultation = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [canAsk, setCanAsk] = useState(true);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [lastAnswer, setLastAnswer] = useState<{ question: string; answer: string } | null>(null);

  const content = {
    ar: {
      title: "استشارة مجانية بالذكاء الاصطناعي",
      description: "احصل على إجابة فورية لسؤالك المهني - سؤال واحد مجاني كل 24 ساعة",
      selectCategory: "اختر مجال الاستشارة",
      categories: {
        career_guidance: "التوجيه المهني",
        specialization: "اختيار التخصص أو المسار",
        cv_improvement: "تحسين السيرة الذاتية",
        internship_suggestion: "اقتراح مسار تربص أو تكوين",
      },
      placeholder: "اكتب سؤالك هنا... (مثال: كيف أختار التخصص المناسب لي؟)",
      submit: "إرسال السؤال",
      sending: "جاري الإرسال...",
      nextQuestion: "السؤال التالي متاح بعد",
      hours: "ساعة",
      minutes: "دقيقة",
      seconds: "ثانية",
      loginRequired: "يجب تسجيل الدخول لاستخدام هذه الخدمة",
      login: "تسجيل الدخول",
      features: [
        "إجابات فورية ومخصصة",
        "تحليل ذكي لمسارك المهني",
        "اقتراحات عملية وواقعية",
        "سرية تامة لمعلوماتك",
      ],
      yourQuestion: "سؤالك",
      aiResponse: "رد المستشار الذكي",
    },
    en: {
      title: "Free AI Consultation",
      description: "Get instant answers to your career questions - one free question every 24 hours",
      selectCategory: "Select consultation area",
      categories: {
        career_guidance: "Career Guidance",
        specialization: "Choosing Specialization or Path",
        cv_improvement: "CV Improvement",
        internship_suggestion: "Internship or Training Path Suggestion",
      },
      placeholder: "Write your question here... (e.g., How do I choose the right specialization?)",
      submit: "Submit Question",
      sending: "Sending...",
      nextQuestion: "Next question available in",
      hours: "hours",
      minutes: "minutes",
      seconds: "seconds",
      loginRequired: "Login required to use this service",
      login: "Login",
      features: [
        "Instant personalized answers",
        "Smart career path analysis",
        "Practical and realistic suggestions",
        "Complete confidentiality",
      ],
      yourQuestion: "Your Question",
      aiResponse: "AI Consultant Response",
    },
  };

  const t = content[language];

  useEffect(() => {
    if (user) {
      checkConsultationLimit();
    }
  }, [user]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (remainingSeconds > 0) {
      interval = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            setCanAsk(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [remainingSeconds]);

  const checkConsultationLimit = async () => {
    if (!user) return;
    
    const { data, error } = await supabase.rpc("can_ask_free_consultation", {
      p_user_id: user.id,
    });

    if (!error && data) {
      const result = data as { can_ask: boolean; remaining_seconds: number; next_available: string | null };
      setCanAsk(result.can_ask);
      setRemainingSeconds(result.remaining_seconds || 0);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { hours, minutes, seconds };
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error(t.loginRequired);
      return;
    }

    if (!question.trim() || !category) {
      toast.error(language === "ar" ? "يرجى ملء جميع الحقول" : "Please fill all fields");
      return;
    }

    if (!canAsk) {
      toast.error(language === "ar" ? "يجب الانتظار حتى انتهاء المدة المحددة" : "Please wait until the timer ends");
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("career-ai-consultation", {
        body: { question, category, language },
      });

      if (error) throw error;

      setLastAnswer({ question, answer: data.answer });
      setQuestion("");
      setCategory("");
      await checkConsultationLimit();
      
      toast.success(language === "ar" ? "تم استلام الإجابة بنجاح" : "Answer received successfully");
    } catch (error) {
      console.error("Error:", error);
      toast.error(language === "ar" ? "حدث خطأ أثناء معالجة طلبك" : "Error processing your request");
    } finally {
      setIsLoading(false);
    }
  };

  const time = formatTime(remainingSeconds);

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

  return (
    <div className="space-y-6">
      {/* Features */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {t.features.map((feature, index) => (
          <div key={index} className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/10">
            <Sparkles className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm">{feature}</span>
          </div>
        ))}
      </div>

      {/* Main Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-gradient-to-br from-primary to-primary/60">
              <Bot className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle>{t.title}</CardTitle>
              <CardDescription>{t.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Timer */}
          {!canAsk && remainingSeconds > 0 && (
            <div className="flex items-center justify-center gap-2 p-4 rounded-lg bg-warning/10 border border-warning/20">
              <Clock className="h-5 w-5 text-warning" />
              <span className="text-warning font-medium">{t.nextQuestion}:</span>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-warning border-warning/30">
                  {time.hours} {t.hours}
                </Badge>
                <Badge variant="outline" className="text-warning border-warning/30">
                  {time.minutes} {t.minutes}
                </Badge>
                <Badge variant="outline" className="text-warning border-warning/30">
                  {time.seconds} {t.seconds}
                </Badge>
              </div>
            </div>
          )}

          {/* Category Selection */}
          <Select value={category} onValueChange={setCategory} disabled={!canAsk}>
            <SelectTrigger>
              <SelectValue placeholder={t.selectCategory} />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(t.categories).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Question Input */}
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.placeholder}
            className="min-h-[120px] resize-none"
            disabled={!canAsk}
          />

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !canAsk || !question.trim() || !category}
            className="w-full"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                {t.sending}
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                {t.submit}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Last Answer */}
      {lastAnswer && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6 space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">{t.yourQuestion}</p>
              <p className="text-foreground">{lastAnswer.question}</p>
            </div>
            <div className="border-t pt-4">
              <p className="text-sm font-medium text-primary mb-2">{t.aiResponse}</p>
              <div className="prose prose-sm max-w-none whitespace-pre-wrap">
                {lastAnswer.answer}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIConsultation;
