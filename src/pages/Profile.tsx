import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import ProgressCard from "@/components/gamification/ProgressCard";
import CVAnalyzer from "@/components/ai/CVAnalyzer";
import CVUploader from "@/components/profile/CVUploader";
import { User, MapPin, Phone, Mail, GraduationCap, Briefcase, Save, Loader2, Plus, X, Brain, Target, Sparkles, BarChart3, UserCheck, Zap } from "lucide-react";
import profileHeroImage from "@/assets/profile-hero.png";

const wilayasList = [
  "أدرار", "الشلف", "الأغواط", "أم البواقي", "باتنة", "بجاية", "بسكرة", "بشار",
  "البليدة", "البويرة", "تمنراست", "تبسة", "تلمسان", "تيارت", "تيزي وزو", "الجزائر",
  "الجلفة", "جيجل", "سطيف", "سعيدة", "سكيكدة", "سيدي بلعباس", "عنابة", "قالمة",
  "قسنطينة", "المدية", "مستغانم", "المسيلة", "معسكر", "ورقلة", "وهران", "البيض",
  "إليزي", "برج بوعريريج", "بومرداس", "الطارف", "تندوف", "تيسمسيلت", "الوادي",
  "خنشلة", "سوق أهراس", "تيبازة", "ميلة", "عين الدفلى", "النعامة", "عين تموشنت",
  "غرداية", "غليزان"
];

const educationLevels = [
  "ثانوي", "ليسانس", "ماستر", "دكتوراه", "تكوين مهني", "أخرى"
];

const fieldsOfStudy = [
  "علوم الحاسوب", "العلوم الاقتصادية", "الحقوق", "الطب", "الصيدلة", "الهندسة المعمارية",
  "علم النفس", "الأرطوفونيا", "التمريض", "المحاسبة", "التربية", "اللغات", "الإعلام الآلي",
  "التجارة", "الإدارة", "الفنون", "أخرى"
];

export default function Profile() {
  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { language } = useLanguage();
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    city: "",
    bio: "",
    education_level: "",
    field_of_study: "",
    graduation_year: "",
    skills: [] as string[],
    preferred_domains: [] as string[],
    preferred_cities: [] as string[]
  });
  const [newSkill, setNewSkill] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
        city: profile.city || "",
        bio: profile.bio || "",
        education_level: profile.education_level || "",
        field_of_study: profile.field_of_study || "",
        graduation_year: profile.graduation_year?.toString() || "",
        skills: profile.skills || [],
        preferred_domains: profile.preferred_domains || [],
        preferred_cities: profile.preferred_cities || []
      });
      setCvUrl(profile.cv_url || null);
    }
  }, [profile]);

  const handleSave = async () => {
    if (!profile) return;
    
    setLoading(true);
    
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: formData.full_name,
        phone: formData.phone,
        city: formData.city,
        bio: formData.bio,
        education_level: formData.education_level,
        field_of_study: formData.field_of_study,
        graduation_year: formData.graduation_year ? parseInt(formData.graduation_year) : null,
        skills: formData.skills,
        preferred_domains: formData.preferred_domains,
        preferred_cities: formData.preferred_cities
      })
      .eq('id', profile.id);

    setLoading(false);

    if (error) {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive"
      });
    } else {
      await refreshProfile();
      toast({
        title: "✅ تم الحفظ",
        description: "تم تحديث ملفك الشخصي بنجاح"
      });
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, newSkill.trim()]
      });
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(s => s !== skill)
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) return null;

  const completionPercentage = calculateCompletion(formData);

  return (
    <div>
      {/* Hero Image Section - Full Width */}
      <section className="relative w-full h-72 md:h-96 overflow-hidden">
        <img 
          src={profileHeroImage} 
          alt={language === 'ar' ? 'الملف الشخصي' : 'Profile'} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/50 to-background" />
        <div className="absolute bottom-8 left-0 right-0 text-center">
          <div className="container mx-auto flex flex-col md:flex-row items-center justify-center gap-4">
            <div>
              <h1 className="text-3xl md:text-5xl font-extrabold text-foreground drop-shadow-lg">
                {language === 'ar' ? 'ملفي الشخصي' : 'My Profile'}
              </h1>
              <p className="text-muted-foreground text-lg mt-2">
                {language === 'ar' ? 'أكمل بياناتك للحصول على توصيات أفضل' : 'Complete your data for better recommendations'}
              </p>
            </div>
            <Badge variant={completionPercentage === 100 ? "default" : "secondary"} className="text-lg px-6 py-3">
              {completionPercentage}% {language === 'ar' ? 'مكتمل' : 'complete'}
            </Badge>
          </div>
        </div>
      </section>

      <div className="container mx-auto py-8 space-y-6 -mt-8">

      {/* AI Services Quick Access */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 via-background to-accent/5">
        <CardContent className="py-4">
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <span className="font-medium text-sm">{language === 'ar' ? 'تحسين ملفك بالذكاء الاصطناعي:' : 'Improve your profile with AI:'}</span>
              <Badge variant="secondary" className="text-xs">
                <Zap className="w-3 h-3 mr-1" />
                {language === 'ar' ? 'نشط' : 'Active'}
              </Badge>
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

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="profile" className="gap-2">
            <User className="w-4 h-4" />
            {language === 'ar' ? 'الملف الشخصي' : 'Profile'}
          </TabsTrigger>
          <TabsTrigger value="cv-analyzer" className="gap-2">
            <Brain className="w-4 h-4" />
            {language === 'ar' ? 'محلل السيرة الذاتية' : 'CV Analyzer'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                المعلومات الشخصية
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name">الاسم الكامل</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    placeholder="أحمد محمد"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0555123456"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">المدينة</Label>
                <Select 
                  value={formData.city} 
                  onValueChange={(value) => setFormData({ ...formData, city: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الولاية" />
                  </SelectTrigger>
                  <SelectContent>
                    {wilayasList.map((city) => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">نبذة عنك</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="اكتب نبذة مختصرة عن نفسك وأهدافك المهنية..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                التعليم والمهارات
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>المستوى التعليمي</Label>
                  <Select 
                    value={formData.education_level} 
                    onValueChange={(value) => setFormData({ ...formData, education_level: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر المستوى" />
                    </SelectTrigger>
                    <SelectContent>
                      {educationLevels.map((level) => (
                        <SelectItem key={level} value={level}>{level}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>سنة التخرج</Label>
                  <Input
                    type="number"
                    value={formData.graduation_year}
                    onChange={(e) => setFormData({ ...formData, graduation_year: e.target.value })}
                    placeholder="2024"
                    min="1990"
                    max="2030"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>التخصص</Label>
                <Select 
                  value={formData.field_of_study} 
                  onValueChange={(value) => setFormData({ ...formData, field_of_study: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التخصص" />
                  </SelectTrigger>
                  <SelectContent>
                    {fieldsOfStudy.map((field) => (
                      <SelectItem key={field} value={field}>{field}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Skills */}
              <div className="space-y-2">
                <Label>المهارات</Label>
                <div className="flex gap-2">
                  <Input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="أضف مهارة..."
                    onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                  />
                  <Button type="button" onClick={addSkill} size="icon">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="flex items-center gap-1">
                      {skill}
                      <button onClick={() => removeSkill(skill)}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSave} className="w-full" disabled={loading}>
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin ml-2" />
            ) : (
              <Save className="w-4 h-4 ml-2" />
            )}
            حفظ التغييرات
          </Button>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <ProgressCard 
            points={profile.points}
            level={profile.level}
            badges={profile.badges || []}
          />

          {/* CV Uploader */}
          <CVUploader
            userId={user.id}
            profileId={profile.id}
            currentCvUrl={cvUrl}
            onUploadSuccess={(url) => {
              setCvUrl(url || null);
              refreshProfile();
            }}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{language === 'ar' ? 'نصائح لإكمال ملفك' : 'Tips to complete your profile'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {!formData.full_name && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                  {language === 'ar' ? 'أضف اسمك الكامل' : 'Add your full name'}
                </div>
              )}
              {!formData.city && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                  {language === 'ar' ? 'حدد مدينتك' : 'Select your city'}
                </div>
              )}
              {formData.skills.length === 0 && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                  {language === 'ar' ? 'أضف مهاراتك' : 'Add your skills'}
                </div>
              )}
              {!cvUrl && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full" />
                  {language === 'ar' ? 'ارفع سيرتك الذاتية' : 'Upload your CV'}
                </div>
              )}
              {completionPercentage === 100 && cvUrl && (
                <div className="text-green-600 font-medium">
                  ✅ {language === 'ar' ? 'ملفك مكتمل! ستحصل على توصيات أفضل.' : 'Your profile is complete! You will get better recommendations.'}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        </div>
        </TabsContent>

        <TabsContent value="cv-analyzer">
          <CVAnalyzer />
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}

function calculateCompletion(data: any): number {
  const fields = ['full_name', 'phone', 'city', 'bio', 'education_level', 'field_of_study'];
  const filled = fields.filter(f => data[f]?.toString().trim()).length;
  const hasSkills = data.skills?.length > 0 ? 1 : 0;
  return Math.round(((filled + hasSkills) / (fields.length + 1)) * 100);
}
