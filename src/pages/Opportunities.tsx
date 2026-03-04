import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import InteractiveGradient from "@/components/home/InteractiveGradient";
import HeroSection from "@/components/shared/HeroSection";
import AnimatedSection from "@/components/shared/AnimatedSection";
import BookingModal from "@/components/booking/BookingModal";
import { useNavigate } from "react-router-dom";
import { Building2, MapPin, Clock, CreditCard, Filter, Sparkles, Users, Building, Brain, Target, BarChart3, UserCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import opportunitiesSection from "@/assets/opportunities-section.png";
import { opportunitiesData, getDurationText, getOpportunityField, type OpportunityData } from "@/data/opportunitiesData";

export default function Opportunities() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, profile } = useAuth();
  const { language } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [cityFilter, setCityFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedOpportunity, setSelectedOpportunity] = useState<OpportunityData | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => { 
    document.title = language === 'ar' ? "فرص التربص" : "Internship Opportunities"; 
    setLoading(false);
  }, [language]);

  const handleBook = (opportunity: OpportunityData) => {
    if (!user) {
      toast({
        title: language === 'ar' ? "يجب تسجيل الدخول" : "Login required",
        description: language === 'ar' ? "سجل دخولك أو أنشئ حساباً للحجز" : "Login or create an account to book",
        variant: "destructive"
      });
      navigate('/auth');
      return;
    }
    setSelectedOpportunity(opportunity);
    setBookingModalOpen(true);
  };

  const filteredOpportunities = opportunitiesData.filter(op => {
    const title = getOpportunityField(op, "title", language);
    const domain = getOpportunityField(op, "domain", language);
    const city = getOpportunityField(op, "city", language);
    const type = getOpportunityField(op, "type", language);
    
    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         domain.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCity = cityFilter === "all" || city === cityFilter;
    const matchesType = typeFilter === "all" || type === typeFilter;
    return matchesSearch && matchesCity && matchesType;
  });

  const cities = [...new Set(opportunitiesData.map(op => getOpportunityField(op, "city", language)))];
  const types = [...new Set(opportunitiesData.map(op => getOpportunityField(op, "type", language)))];

  return (
    <div>
      {/* Hero Section with Parallax */}
      <section className="container mx-auto pt-6 px-4">
        <HeroSection
          image={opportunitiesSection}
          title={language === 'ar' ? 'فرص التربص المدفوعة' : 'Paid Internship Opportunities'}
          subtitle={language === 'ar' 
            ? `${filteredOpportunities.length} فرصة متاحة - أسعار رمزية مع ضمان الشهادة` 
            : `${filteredOpportunities.length} opportunities available - Symbolic prices with certificate guarantee`}
          height="md"
          overlay="gradient"
        >
          <div className="flex items-center gap-4 flex-wrap mt-4">
            <div className="flex items-center gap-2 text-sm bg-background/20 px-3 py-1.5 rounded-full">
              <Building className="w-4 h-4" />
              <span>{language === 'ar' ? '+100 مؤسسة شريكة' : '+100 Partner Organizations'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm bg-background/20 px-3 py-1.5 rounded-full">
              <Users className="w-4 h-4" />
              <span>{language === 'ar' ? '+500 متربص' : '+500 Interns'}</span>
            </div>
            {profile && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Sparkles className="w-4 h-4" />
                {language === 'ar' ? 'توصيات مخصصة لك' : 'Personalized for you'}
              </Badge>
            )}
          </div>
        </HeroSection>
      </section>

      {/* AI Quick Actions Bar */}
      <AnimatedSection animation="fade-up" className="container mx-auto mt-6 px-4">
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 via-background to-accent/5">
          <CardContent className="py-4">
            <div className="flex items-center gap-4 flex-wrap justify-center">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <span className="font-medium text-sm">{language === 'ar' ? 'خدمات AI:' : 'AI Services:'}</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button variant="outline" size="sm" className="gap-2 hover:bg-violet-500/10 hover:border-violet-500/50">
                  <Target className="h-4 w-4 text-violet-500" />
                  {language === 'ar' ? 'مطابقة ذكية' : 'Smart Matching'}
                </Button>
                <Button variant="outline" size="sm" className="gap-2 hover:bg-blue-500/10 hover:border-blue-500/50">
                  <Sparkles className="h-4 w-4 text-blue-500" />
                  {language === 'ar' ? 'توصيات' : 'Recommendations'}
                </Button>
                <Button variant="outline" size="sm" className="gap-2 hover:bg-emerald-500/10 hover:border-emerald-500/50">
                  <BarChart3 className="h-4 w-4 text-emerald-500" />
                  {language === 'ar' ? 'تحليل المهارات' : 'Skills Analysis'}
                </Button>
                <Button variant="outline" size="sm" className="gap-2 hover:bg-orange-500/10 hover:border-orange-500/50">
                  <UserCheck className="h-4 w-4 text-orange-500" />
                  {language === 'ar' ? 'ملف ذكي' : 'Smart Profile'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Search & Filters */}
      <AnimatedSection animation="fade-up" className="container mx-auto mt-8 px-4">
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Input
              placeholder={language === 'ar' ? "ابحث عن فرصة..." : "Search for opportunity..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 min-w-[200px]"
            />
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={language === 'ar' ? "كل المدن" : "All cities"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === 'ar' ? "كل المدن" : "All cities"}</SelectItem>
                {cities.map(city => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder={language === 'ar' ? "كل الأنواع" : "All types"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === 'ar' ? "كل الأنواع" : "All types"}</SelectItem>
                {types.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => {
              toast({ 
                title: language === 'ar' ? "✅ تم تحديد الموقع" : "✅ Location detected", 
                description: language === 'ar' ? "نعرض الآن الفرص الأقرب إليك" : "Now showing nearest opportunities" 
              });
            }}>
              <MapPin className="w-4 h-4 mx-1" /> {language === 'ar' ? 'استخدم موقعي' : 'Use my location'}
            </Button>
            <Button onClick={() => setSearchTerm("")}>
              <Filter className="w-4 h-4 mx-1" /> {language === 'ar' ? 'إعادة ضبط' : 'Reset'}
            </Button>
          </div>
        </div>
      </AnimatedSection>

      {/* Opportunities Grid */}
      <section className="container mx-auto grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-8 px-4">
        {loading ? (
          [...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-muted rounded" />
              </CardContent>
            </Card>
          ))
        ) : filteredOpportunities.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground text-lg">{language === 'ar' ? 'لم يتم العثور على فرص تطابق معاييرك' : 'No opportunities match your criteria'}</p>
            <Button variant="outline" className="mt-4" onClick={() => {
              setSearchTerm("");
              setCityFilter("all");
              setTypeFilter("all");
            }}>
              {language === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset filters'}
            </Button>
          </div>
        ) : (
          filteredOpportunities.map((op, index) => (
            <AnimatedSection key={op.id} animation="fade-up" delay={index * 0.05}>
              <Card className="hover-scale border-primary/20 group h-full flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base">{getOpportunityField(op, "title", language)}</CardTitle>
                    <Badge variant="secondary" className="shrink-0">
                      ⭐ {op.rating?.toFixed(1) || '4.5'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="destructive">{language === 'ar' ? 'مدفوع' : 'Paid'}</Badge>
                    <Badge variant="outline">{op.price} {language === 'ar' ? 'دج' : 'DZD'}</Badge>
                    <Badge variant="secondary">{getOpportunityField(op, "type", language)}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 flex-1 flex flex-col">
                  <p className="text-sm text-muted-foreground line-clamp-2">{getOpportunityField(op, "description", language)}</p>
                  
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="w-4 h-4 text-primary" /> 
                      {getOpportunityField(op, "company", language)}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-primary" /> 
                      {getOpportunityField(op, "city", language)}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-primary" /> 
                      {getDurationText(op.duration_weeks || 4, language)}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-primary" /> 
                      {op.available_spots} {language === 'ar' ? 'مقاعد متبقية من' : 'spots left of'} {op.max_spots}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CreditCard className="w-4 h-4 text-primary" /> 
                      {language === 'ar' ? 'شهادة إتمام معتمدة' : 'Certified completion certificate'}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 mt-auto">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => navigate(`/opportunity/${op.id}`)}
                      className="flex-1"
                    >
                      {language === 'ar' ? 'عرض التفاصيل' : 'View details'}
                    </Button>
                    <Button 
                      size="sm" 
                      onClick={() => handleBook(op)}
                      disabled={op.available_spots === 0}
                      className="flex-1"
                    >
                      {op.available_spots === 0 ? (language === 'ar' ? 'مكتمل' : 'Full') : (language === 'ar' ? 'احجز الآن' : 'Book now')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          ))
        )}
      </section>

      {/* CTA Section */}
      <AnimatedSection animation="scale" className="container mx-auto my-16 px-4">
        <InteractiveGradient>
          <div className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-2">{language === 'ar' ? 'هل أنت مؤسسة؟' : 'Are you an organization?'}</h2>
            <p className="text-muted-foreground mb-4">{language === 'ar' ? 'انشر فرص التربص بسهولة واحصل على متدربين مؤهلين.' : 'Easily post internship opportunities and get qualified interns.'}</p>
            <Button variant="hero" onClick={() => navigate('/ads')}>{language === 'ar' ? 'ابدأ النشر الآن' : 'Start posting now'}</Button>
          </div>
        </InteractiveGradient>
      </AnimatedSection>

      {selectedOpportunity && (
        <BookingModal
          open={bookingModalOpen}
          onOpenChange={setBookingModalOpen}
          opportunity={{
            id: selectedOpportunity.id,
            title: getOpportunityField(selectedOpportunity, "title", language),
            price: selectedOpportunity.price,
            available_spots: selectedOpportunity.available_spots
          }}
          language={language}
        />
      )}
    </div>
  );
}
