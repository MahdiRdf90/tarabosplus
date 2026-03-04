import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { Building2, MapPin, Clock, Users, Award, Star, CheckCircle, AlertCircle, Loader2, Calendar, CreditCard } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import BookingModal from "@/components/booking/BookingModal";
import { opportunitiesData, getDurationText, getOpportunityField, getOpportunityArray, type OpportunityData } from "@/data/opportunitiesData";

export default function OpportunityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const [opportunity, setOpportunity] = useState<OpportunityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  
  useEffect(() => {
    document.title = language === 'ar' ? 'تفاصيل الفرصة' : 'Opportunity Details';
    
    if (id) {
      const found = opportunitiesData.find(op => op.id === id);
      if (found) {
        setOpportunity(found);
        const title = getOpportunityField(found, "title", language);
        document.title = `${language === 'ar' ? 'تفاصيل الفرصة' : 'Opportunity Details'} - ${title}`;
      }
    }
    setLoading(false);
  }, [id, language]);

  const handleBook = () => {
    if (!user) {
      toast({
        title: language === 'ar' ? "يجب تسجيل الدخول" : "Login required",
        description: language === 'ar' ? "سجل دخولك أو أنشئ حساباً للحجز" : "Login or create an account to book",
        variant: "destructive"
      });
      navigate('/auth');
      return;
    }
    setBookingModalOpen(true);
  };

  if (loading) {
    return (
      <div className="container mx-auto pt-10 flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">{language === 'ar' ? 'جاري تحميل التفاصيل...' : 'Loading details...'}</p>
        </div>
      </div>
    );
  }

  if (!opportunity) {
    return (
      <div className="container mx-auto pt-10 flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-bold mb-2">{language === 'ar' ? 'الفرصة غير موجودة' : 'Opportunity not found'}</h2>
          <p className="text-muted-foreground mb-4">{language === 'ar' ? 'لم يتم العثور على هذه الفرصة' : 'This opportunity was not found'}</p>
          <Button onClick={() => navigate('/opportunities')}>
            {language === 'ar' ? 'العودة إلى الفرص' : 'Back to opportunities'}
          </Button>
        </div>
      </div>
    );
  }

  const title = getOpportunityField(opportunity, "title", language);
  const domain = getOpportunityField(opportunity, "domain", language);
  const city = getOpportunityField(opportunity, "city", language);
  const type = getOpportunityField(opportunity, "type", language);
  const description = getOpportunityField(opportunity, "description", language);
  const company = getOpportunityField(opportunity, "company", language);
  const schedule = getOpportunityField(opportunity, "schedule", language);
  const requirements = getOpportunityArray(opportunity, "requirements", language);
  const benefits = getOpportunityArray(opportunity, "benefits", language);

  return (
    <section className="container mx-auto pt-10 px-4 pb-16">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <span>{language === 'ar' ? 'فرص التربص' : 'Internship Opportunities'}</span>
          <span>/</span>
          <span className="text-primary">{language === 'ar' ? 'تفاصيل الفرصة' : 'Opportunity Details'}</span>
        </div>
        <h1 className="text-3xl font-extrabold mb-2">{title}</h1>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">{company}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">{city}</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">{opportunity.rating?.toFixed(1) || '4.5'} {language === 'ar' ? 'تقييم' : 'rating'}</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'وصف الفرصة' : 'Opportunity Description'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">{description}</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    {language === 'ar' ? 'المهارات المطلوبة' : 'Required Skills'}
                  </h4>
                  <ul className="space-y-1">
                    {requirements.map((req: string, index: number) => (
                      <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Award className="w-4 h-4 text-primary" />
                    {language === 'ar' ? 'ما ستحصل عليه' : 'What You Will Get'}
                  </h4>
                  <ul className="space-y-1">
                    {benefits.map((benefit: string, index: number) => (
                      <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'تفاصيل التربص' : 'Internship Details'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Clock className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{language === 'ar' ? 'نوع التربص' : 'Internship Type'}</p>
                    <p className="text-sm text-muted-foreground">{type}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Calendar className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{language === 'ar' ? 'المدة الزمنية' : 'Duration'}</p>
                    <p className="text-sm text-muted-foreground">{getDurationText(opportunity.duration_weeks || 4, language)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Users className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{language === 'ar' ? 'عدد المقاعد' : 'Available Spots'}</p>
                    <p className="text-sm text-muted-foreground">
                      {opportunity.available_spots} {language === 'ar' ? 'متاح من أصل' : 'available of'} {opportunity.max_spots}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <CreditCard className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">{language === 'ar' ? 'السعر' : 'Price'}</p>
                    <p className="text-sm text-muted-foreground">{opportunity.price} {language === 'ar' ? 'دج' : 'DZD'}</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                <p className="font-medium mb-1">{language === 'ar' ? 'جدولة العمل' : 'Work Schedule'}</p>
                <p className="text-sm text-muted-foreground">{schedule}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'مراجعات المتربصين السابقين' : 'Previous Interns Reviews'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {opportunity.reviews?.map((review, index: number) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star 
                          key={star} 
                          className={`w-4 h-4 ${star <= review.rating ? 'fill-primary text-primary' : 'text-muted-foreground'}`} 
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium">{language === 'ar' ? review.name_ar : review.name_en}</span>
                    <Badge variant="secondary">{language === 'ar' ? review.title_ar : review.title_en}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">"{language === 'ar' ? review.comment_ar : review.comment_en}"</p>
                  <p className="text-xs text-muted-foreground mt-2">{language === 'ar' ? review.timeAgo_ar : review.timeAgo_en}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle>{language === 'ar' ? 'معلومات المؤسسة' : 'Organization Info'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium">{company}</h4>
                <p className="text-sm text-muted-foreground">{city}</p>
              </div>
              
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-primary" />
                <span className="font-medium">{opportunity.rating?.toFixed(1) || '4.5'}</span>
                <span className="text-sm text-muted-foreground">({opportunity.reviews?.length || 0} {language === 'ar' ? 'تقييم' : 'reviews'})</span>
              </div>
              
              <div className="space-y-2 flex flex-wrap gap-2">
                <Badge variant="secondary">{domain}</Badge>
                <Badge variant="secondary">{type}</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-gradient-to-b from-primary/5 to-transparent">
            <CardHeader>
              <CardTitle className="text-primary">{language === 'ar' ? 'تقديم على هذه الفرصة' : 'Apply for this opportunity'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <p className="font-medium">{language === 'ar' ? 'المقاعد المتبقية' : 'Remaining Spots'}</p>
                <p className="text-2xl font-bold text-primary">{opportunity.available_spots}</p>
                <p className="text-xs text-muted-foreground">{language === 'ar' ? `من أصل ${opportunity.max_spots} مقاعد` : `of ${opportunity.max_spots} spots`}</p>
              </div>
              
              <div className={`p-3 rounded-lg ${opportunity.available_spots > 0 ? 'bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800'}`}>
                <p className={`text-sm font-medium ${opportunity.available_spots > 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                  {opportunity.available_spots > 0 ? (language === 'ar' ? '🟢 متاحة للتقديم' : '🟢 Available') : (language === 'ar' ? '🔴 مكتملة' : '🔴 Fully booked')}
                </p>
              </div>
              
              <Button 
                className="w-full" 
                size="lg" 
                disabled={opportunity.available_spots === 0} 
                onClick={handleBook}
              >
                {opportunity.available_spots > 0 ? (language === 'ar' ? 'احجز الآن' : 'Book Now') : (language === 'ar' ? 'المقاعد مكتملة' : 'Fully Booked')}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardContent className="pt-6 space-y-3">
              <Button variant="outline" className="w-full">
                💾 {language === 'ar' ? 'حفظ الفرصة' : 'Save Opportunity'}
              </Button>
              <Button variant="outline" className="w-full">
                📤 {language === 'ar' ? 'مشاركة الفرصة' : 'Share Opportunity'}
              </Button>
              <Button variant="outline" className="w-full">
                💬 {language === 'ar' ? 'راسل المؤسسة' : 'Contact Organization'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {opportunity && (
        <BookingModal
          open={bookingModalOpen}
          onOpenChange={setBookingModalOpen}
          opportunity={{
            id: opportunity.id,
            title: title,
            price: opportunity.price,
            available_spots: opportunity.available_spots
          }}
          language={language}
        />
      )}
    </section>
  );
}
