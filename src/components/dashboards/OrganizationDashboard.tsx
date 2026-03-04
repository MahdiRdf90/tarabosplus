import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Building2, Users, Briefcase, Plus, Eye, Edit,
  TrendingUp, Calendar, MapPin, Clock
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface OrganizationDashboardProps {
  profile: any;
  stats: {
    opportunities: any[];
    totalBookings: number;
  };
  onRefresh: () => void;
}

export default function OrganizationDashboard({ profile, stats, onRefresh }: OrganizationDashboardProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    domain: 'تكنولوجيا المعلومات',
    city: 'الجزائر العاصمة',
    type: 'صيفي',
    duration_weeks: 8,
    price: 800,
    max_spots: 10,
  });

  const domains = [
    { ar: 'تكنولوجيا المعلومات', en: 'IT' },
    { ar: 'التسويق', en: 'Marketing' },
    { ar: 'المالية', en: 'Finance' },
    { ar: 'التصميم', en: 'Design' },
    { ar: 'الموارد البشرية', en: 'HR' },
    { ar: 'الهندسة', en: 'Engineering' },
    { ar: 'القانون', en: 'Law' },
    { ar: 'الطب', en: 'Medicine' },
  ];

  const cities = ['الجزائر العاصمة', 'وهران', 'قسنطينة', 'عنابة', 'سطيف', 'باتنة', 'بجاية'];

  const types = [
    { value: 'قصير', label: { ar: 'قصير (1-4 أسابيع)', en: 'Short (1-4 weeks)' }, price: 500 },
    { value: 'صيفي', label: { ar: 'صيفي (4-8 أسابيع)', en: 'Summer (4-8 weeks)' }, price: 800 },
    { value: 'طويل', label: { ar: 'طويل (8+ أسابيع)', en: 'Long (8+ weeks)' }, price: 1200 },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.from('opportunities').insert({
        ...formData,
        organization_id: profile.id,
        available_spots: formData.max_spots,
        is_active: true,
        requirements: [],
        benefits: [],
      });
      if (error) throw error;
      toast({ title: language === 'ar' ? "تم إضافة الفرصة بنجاح" : "Opportunity added successfully" });
      setIsAddDialogOpen(false);
      onRefresh();
    } catch (error) {
      toast({ title: language === 'ar' ? "خطأ" : "Error", description: language === 'ar' ? "فشل إضافة الفرصة" : "Failed to add opportunity", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const totalApplicants = stats.opportunities.reduce((sum, opp) => sum + (opp.max_spots - opp.available_spots), 0);

  return (
    <section className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {t('dashboard.welcome')}, {profile.full_name || (language === 'ar' ? 'مؤسسة' : 'Organization')}! 🏢
              </h1>
              <p className="text-muted-foreground">{t('dashboard.org.title')}</p>
            </div>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="hero">
                <Plus className="h-4 w-4 mx-2" />
                {language === 'ar' ? 'إضافة فرصة جديدة' : 'Add opportunity'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{language === 'ar' ? 'إضافة فرصة تربص جديدة' : 'Add new internship opportunity'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">{language === 'ar' ? 'عنوان الفرصة' : 'Opportunity title'}</Label>
                  <Input id="title" dir={language === 'ar' ? 'rtl' : 'ltr'} placeholder={language === 'ar' ? 'مثال: تربص في تطوير الويب' : 'Ex: Web development internship'} value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">{language === 'ar' ? 'الوصف' : 'Description'}</Label>
                  <Textarea id="description" dir={language === 'ar' ? 'rtl' : 'ltr'} placeholder={language === 'ar' ? 'وصف تفصيلي للفرصة...' : 'Detailed description...'} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>{language === 'ar' ? 'المجال' : 'Field'}</Label>
                    <Select value={formData.domain} onValueChange={(v) => setFormData({ ...formData, domain: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{domains.map((d) => <SelectItem key={d.ar} value={d.ar}>{d[language]}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>{language === 'ar' ? 'المدينة' : 'City'}</Label>
                    <Select value={formData.city} onValueChange={(v) => setFormData({ ...formData, city: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="grid gap-2">
                    <Label>{language === 'ar' ? 'النوع' : 'Type'}</Label>
                    <Select value={formData.type} onValueChange={(v) => { const t = types.find(x => x.value === v); setFormData({ ...formData, type: v, price: t?.price || 800 }); }}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{types.map((t) => <SelectItem key={t.value} value={t.value}>{t.label[language]}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="duration">{language === 'ar' ? 'المدة (أسابيع)' : 'Duration (weeks)'}</Label>
                    <Input id="duration" type="number" min={1} max={52} value={formData.duration_weeks} onChange={(e) => setFormData({ ...formData, duration_weeks: parseInt(e.target.value) })} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="spots">{language === 'ar' ? 'عدد الأماكن' : 'Spots'}</Label>
                    <Input id="spots" type="number" min={1} max={100} value={formData.max_spots} onChange={(e) => setFormData({ ...formData, max_spots: parseInt(e.target.value) })} />
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <span className="text-muted-foreground">{language === 'ar' ? 'السعر المقترح:' : 'Suggested price:'}</span>
                  <span className="text-2xl font-bold text-primary">{formData.price} {language === 'ar' ? 'دج' : 'DZD'}</span>
                </div>
                <Button type="submit" variant="hero" disabled={loading}>
                  {loading ? (language === 'ar' ? 'جاري الإضافة...' : 'Adding...') : (language === 'ar' ? 'إضافة الفرصة' : 'Add opportunity')}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{language === 'ar' ? 'الفرص المنشورة' : 'Published opportunities'}</CardTitle>
            <Briefcase className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.opportunities.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{language === 'ar' ? 'فرصة نشطة' : 'active opportunities'}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{language === 'ar' ? 'المتقدمون' : 'Applicants'}</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalApplicants}</div>
            <p className="text-xs text-muted-foreground mt-1">{language === 'ar' ? 'متقدم إجمالي' : 'total applicants'}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{language === 'ar' ? 'الأماكن المتبقية' : 'Remaining spots'}</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.opportunities.reduce((sum, opp) => sum + opp.available_spots, 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">{language === 'ar' ? 'مكان متاح' : 'available spots'}</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{language === 'ar' ? 'معدل الملء' : 'Fill rate'}</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.opportunities.length > 0 ? Math.round((totalApplicants / stats.opportunities.reduce((sum, opp) => sum + opp.max_spots, 0)) * 100) : 0}%</div>
            <p className="text-xs text-muted-foreground mt-1">{language === 'ar' ? 'نسبة الإشغال' : 'occupancy rate'}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">{language === 'ar' ? 'فرص التربص المنشورة' : 'Published opportunities'}</CardTitle>
          <CardDescription>{language === 'ar' ? 'إدارة وتتبع فرص التربص الخاصة بمؤسستك' : 'Manage and track your opportunities'}</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.opportunities.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground mb-4">{language === 'ar' ? 'لم تنشر أي فرص تربص بعد' : "No opportunities published yet"}</p>
              <Button variant="hero" onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mx-2" />
                {language === 'ar' ? 'إضافة أول فرصة' : 'Add first opportunity'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.opportunities.map((opportunity) => (
                <div key={opportunity.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border border-border hover:border-primary/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Briefcase className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{opportunity.title}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{opportunity.city}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" />{opportunity.max_spots - opportunity.available_spots}/{opportunity.max_spots}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={opportunity.available_spots > 0 ? 'default' : 'secondary'}>{opportunity.available_spots > 0 ? (language === 'ar' ? 'نشطة' : 'Active') : (language === 'ar' ? 'مكتملة' : 'Full')}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/opportunities/${opportunity.id}`)}><Eye className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
