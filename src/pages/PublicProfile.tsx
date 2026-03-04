import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  User, MapPin, GraduationCap, Mail, Phone, Star, Trophy,
  Briefcase, ArrowLeft, CheckCircle2, Award
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface PublicProfileData {
  id: string;
  full_name: string;
  city: string | null;
  bio: string | null;
  education_level: string | null;
  field_of_study: string | null;
  graduation_year: number | null;
  skills: string[] | null;
  points: number | null;
  level: number | null;
  badges: string[] | null;
  avatar_url: string | null;
}

interface CompletedBooking {
  id: string;
  booking_date: string;
  opportunity: {
    title: string;
    domain: string;
    city: string;
  };
}

interface EvaluationSummary {
  averageRating: number;
  totalEvaluations: number;
  recommendationRate: number;
}

export default function PublicProfile() {
  const { shareId } = useParams<{ shareId: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [bookings, setBookings] = useState<CompletedBooking[]>([]);
  const [evalSummary, setEvalSummary] = useState<EvaluationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (shareId) {
      fetchPublicProfile();
    }
  }, [shareId]);

  const fetchPublicProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch public profile by share_id
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          id, full_name, city, bio, education_level, field_of_study,
          graduation_year, skills, points, level, badges, avatar_url
        `)
        .eq('share_id', shareId)
        .eq('is_public', true)
        .single();

      if (profileError || !profileData) {
        setError(language === 'ar' 
          ? 'الملف الشخصي غير موجود أو غير متاح للعرض العام'
          : 'Profile not found or not publicly available');
        setLoading(false);
        return;
      }

      setProfile(profileData);

      // Fetch completed bookings
      const { data: bookingsData } = await supabase
        .from('bookings')
        .select(`
          id, booking_date,
          opportunity:opportunities(title, domain, city)
        `)
        .eq('user_id', profileData.id)
        .eq('status', 'completed')
        .order('booking_date', { ascending: false })
        .limit(5);

      if (bookingsData) {
        setBookings(bookingsData as any);
      }

      // Fetch evaluations summary
      const { data: evalsData } = await supabase
        .from('trainee_evaluations')
        .select('overall_rating, would_recommend')
        .eq('trainee_id', profileData.id);

      if (evalsData && evalsData.length > 0) {
        const avgRating = evalsData.reduce((sum, e) => sum + e.overall_rating, 0) / evalsData.length;
        const recommendCount = evalsData.filter(e => e.would_recommend).length;
        setEvalSummary({
          averageRating: avgRating,
          totalEvaluations: evalsData.length,
          recommendationRate: (recommendCount / evalsData.length) * 100
        });
      }

    } catch (err) {
      console.error('Error fetching profile:', err);
      setError(language === 'ar' ? 'حدث خطأ في تحميل الملف الشخصي' : 'Error loading profile');
    } finally {
      setLoading(false);
    }
  };

  const getEducationLabel = (level: string) => {
    const labels: Record<string, Record<string, string>> = {
      ar: { bac: 'بكالوريا', licence: 'ليسانس', master: 'ماستر', doctorat: 'دكتوراه', bts: 'تقني سامي' },
      en: { bac: 'High School', licence: 'Bachelor', master: 'Master', doctorat: 'PhD', bts: 'Technical Diploma' }
    };
    return labels[language][level] || level;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Skeleton className="h-20 w-20 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="p-8 text-center">
          <User className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">
            {language === 'ar' ? 'غير متاح' : 'Not Available'}
          </h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mx-1" />
            {language === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Header Card */}
      <Card className="mb-6 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary to-blue-600" />
        <CardContent className="pt-0">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-12">
            <div className="w-24 h-24 rounded-full bg-background border-4 border-background flex items-center justify-center overflow-hidden shadow-lg">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12 text-muted-foreground" />
              )}
            </div>
            <div className="text-center sm:text-start flex-1 pb-2">
              <h1 className="text-2xl font-bold">{profile.full_name}</h1>
              {profile.city && (
                <p className="text-muted-foreground flex items-center justify-center sm:justify-start gap-1">
                  <MapPin className="w-4 h-4" />
                  {profile.city}
                </p>
              )}
            </div>
            {profile.level && (
              <Badge variant="secondary" className="text-lg px-4 py-1">
                <Trophy className="w-4 h-4 mx-1" />
                {language === 'ar' ? 'المستوى' : 'Level'} {profile.level}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      {evalSummary && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="text-center p-4">
            <div className="text-3xl font-bold text-primary">{evalSummary.averageRating.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              {language === 'ar' ? 'التقييم' : 'Rating'}
            </div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-3xl font-bold text-green-500">{evalSummary.recommendationRate.toFixed(0)}%</div>
            <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              {language === 'ar' ? 'توصية' : 'Recommend'}
            </div>
          </Card>
          <Card className="text-center p-4">
            <div className="text-3xl font-bold">{evalSummary.totalEvaluations}</div>
            <div className="text-sm text-muted-foreground flex items-center justify-center gap-1">
              <Award className="w-4 h-4" />
              {language === 'ar' ? 'تقييمات' : 'Reviews'}
            </div>
          </Card>
        </div>
      )}

      {/* Bio */}
      {profile.bio && (
        <Card className="mb-6">
          <CardHeader>
            <h3 className="font-semibold">
              {language === 'ar' ? 'نبذة شخصية' : 'About'}
            </h3>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{profile.bio}</p>
          </CardContent>
        </Card>
      )}

      {/* Education */}
      {(profile.education_level || profile.field_of_study) && (
        <Card className="mb-6">
          <CardHeader>
            <h3 className="font-semibold flex items-center gap-2">
              <GraduationCap className="w-5 h-5" />
              {language === 'ar' ? 'التعليم' : 'Education'}
            </h3>
          </CardHeader>
          <CardContent className="space-y-2">
            {profile.education_level && (
              <p>
                <span className="text-muted-foreground">
                  {language === 'ar' ? 'المستوى: ' : 'Level: '}
                </span>
                {getEducationLabel(profile.education_level)}
              </p>
            )}
            {profile.field_of_study && (
              <p>
                <span className="text-muted-foreground">
                  {language === 'ar' ? 'التخصص: ' : 'Field: '}
                </span>
                {profile.field_of_study}
              </p>
            )}
            {profile.graduation_year && (
              <p>
                <span className="text-muted-foreground">
                  {language === 'ar' ? 'سنة التخرج: ' : 'Graduation: '}
                </span>
                {profile.graduation_year}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Skills */}
      {profile.skills && profile.skills.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <h3 className="font-semibold">
              {language === 'ar' ? 'المهارات' : 'Skills'}
            </h3>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, i) => (
                <Badge key={i} variant="secondary">{skill}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Experience */}
      {bookings.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <h3 className="font-semibold flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              {language === 'ar' ? 'الخبرة العملية' : 'Experience'}
            </h3>
          </CardHeader>
          <CardContent className="space-y-3">
            {bookings.map((booking) => (
              <div key={booking.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">{booking.opportunity?.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {booking.opportunity?.domain} • {booking.opportunity?.city}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(booking.booking_date).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US', {
                      year: 'numeric',
                      month: 'long'
                    })}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Badges */}
      {profile.badges && profile.badges.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <h3 className="font-semibold flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              {language === 'ar' ? 'الإنجازات' : 'Achievements'}
            </h3>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profile.badges.map((badge, i) => (
                <Badge key={i} variant="outline" className="border-primary/50">
                  🏆 {badge}
                </Badge>
              ))}
            </div>
            {profile.points && (
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">
                    {language === 'ar' ? 'النقاط المكتسبة' : 'Points earned'}
                  </span>
                  <span className="font-medium">{profile.points}</span>
                </div>
                <Progress value={(profile.points % 100)} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Footer */}
      <div className="text-center text-sm text-muted-foreground py-4">
        {language === 'ar' 
          ? 'تم إنشاء هذا الملف بواسطة تربص بلس'
          : 'Created with Taraboss Plus'}
      </div>
    </div>
  );
}
