import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Clock, Video, Phone, MessageSquare, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConsultantBookingModal from "./ConsultantBookingModal";

interface Consultant {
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
}

const ExpertConsultation = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConsultant, setSelectedConsultant] = useState<Consultant | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const content = {
    ar: {
      title: "استشارة مع خبير مهني",
      description: "احجز جلسة استشارية معمقة مع أحد خبرائنا المتخصصين",
      yearsExp: "سنة خبرة",
      sessionDuration: "مدة الجلسة",
      minutes: "دقيقة",
      price: "د.ج",
      reviews: "تقييم",
      bookNow: "احجز الآن",
      sessionTypes: {
        chat: "محادثة كتابية",
        voice: "مكالمة صوتية",
        video: "مكالمة فيديو",
      },
      loginRequired: "يجب تسجيل الدخول لحجز استشارة",
      login: "تسجيل الدخول",
      noConsultants: "لا يوجد مستشارون متاحون حالياً",
    },
    en: {
      title: "Expert Career Consultation",
      description: "Book an in-depth consultation session with one of our specialized experts",
      yearsExp: "years experience",
      sessionDuration: "Session duration",
      minutes: "minutes",
      price: "DZD",
      reviews: "reviews",
      bookNow: "Book Now",
      sessionTypes: {
        chat: "Text Chat",
        voice: "Voice Call",
        video: "Video Call",
      },
      loginRequired: "Login required to book a consultation",
      login: "Login",
      noConsultants: "No consultants available at the moment",
    },
  };

  const t = content[language];

  useEffect(() => {
    fetchConsultants();
  }, []);

  const fetchConsultants = async () => {
    try {
      const { data, error } = await supabase
        .from("consultants")
        .select("*")
        .eq("is_active", true)
        .order("rating", { ascending: false });

      if (error) throw error;
      setConsultants(data || []);
    } catch (error) {
      console.error("Error fetching consultants:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSessionIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-3 w-3" />;
      case "voice":
        return <Phone className="h-3 w-3" />;
      default:
        return <MessageSquare className="h-3 w-3" />;
    }
  };

  const handleBookConsultant = (consultant: Consultant) => {
    if (!user) {
      navigate("/auth");
      return;
    }
    setSelectedConsultant(consultant);
    setIsModalOpen(true);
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex gap-4">
                <div className="w-16 h-16 bg-muted rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (consultants.length === 0) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground">{t.noConsultants}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">{t.title}</h2>
        <p className="text-muted-foreground">{t.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {consultants.map((consultant) => (
          <Card key={consultant.id} className="hover:shadow-lg transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex gap-4">
                <Avatar className="h-16 w-16 border-2 border-primary/20">
                  <AvatarImage src={consultant.avatar_url || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {(language === "ar" ? consultant.full_name_ar : consultant.full_name)?.charAt(0) || "C"}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">
                    {language === "ar" ? consultant.full_name_ar || consultant.full_name : consultant.full_name}
                  </h3>
                  <p className="text-sm text-primary">
                    {language === "ar" ? consultant.specialization_ar || consultant.specialization : consultant.specialization}
                  </p>
                  
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{consultant.rating}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      ({consultant.total_reviews} {t.reviews})
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mt-4 line-clamp-2">
                {language === "ar" ? consultant.bio_ar || consultant.bio : consultant.bio}
              </p>

              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="outline">
                  {consultant.years_of_experience} {t.yearsExp}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {consultant.session_duration_minutes} {t.minutes}
                </Badge>
                {consultant.session_types?.map((type) => (
                  <Badge key={type} variant="secondary" className="flex items-center gap-1">
                    {getSessionIcon(type)}
                    {t.sessionTypes[type as keyof typeof t.sessionTypes]}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <div className="text-lg font-bold text-primary">
                  {consultant.session_price.toLocaleString()} {t.price}
                </div>
                <Button onClick={() => handleBookConsultant(consultant)}>
                  {t.bookNow}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedConsultant && (
        <ConsultantBookingModal
          consultant={selectedConsultant}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedConsultant(null);
          }}
        />
      )}
    </div>
  );
};

export default ExpertConsultation;
