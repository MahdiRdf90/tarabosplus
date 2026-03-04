import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, Users, Briefcase, Plus, Eye, Edit,
  TrendingUp, Clock, MapPin, CheckCircle2, XCircle, Loader2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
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

interface Opportunity {
  id: string;
  title: string;
  domain: string;
  city: string;
  type: string;
  max_spots: number;
  available_spots: number;
  is_active: boolean;
}

interface ApplicationWithDetails {
  id: string;
  status: string;
  created_at: string;
  profile: {
    full_name: string;
    email: string;
  } | null;
  opportunity: {
    title: string;
  } | null;
}

export default function CompanyDashboardPage() {
  const { language } = useLanguage();
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [recentApplications, setRecentApplications] = useState<ApplicationWithDetails[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    domain: 'تكنولوجيا المعلومات',
    city: 'الجزائر العاصمة',
    type: 'internship',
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
  ];

  const cities = ['الجزائر العاصمة', 'وهران', 'قسنطينة', 'عنابة', 'سطيف', 'باتنة', 'بجاية'];

  const types = [
    { value: 'internship', label: { ar: 'تربص', en: 'Internship' } },
    { value: 'training', label: { ar: 'تدريب', en: 'Training' } },
    { value: 'professional', label: { ar: 'تكوين مهني', en: 'Professional Training' } },
  ];

  useEffect(() => {
    document.title = language === 'ar' ? 'لوحة المؤسسة | تربص بلس' : 'Company Dashboard | Taraboss Plus';
    if (profile?.id) {
      fetchData();
    }
  }, [profile?.id, language]);

  const fetchData = async () => {
    if (!profile?.id) return;
    setLoading(true);
    try {
      // Fetch opportunities
      const { data: opps } = await supabase
        .from('opportunities')
        .select('*')
        .eq('organization_id', profile.id)
        .order('created_at', { ascending: false });

      if (opps) {
        setOpportunities(opps);
      }

      // Fetch recent applications
      const { data: apps } = await supabase
        .from('bookings')
        .select(`
          id, status, created_at,
          profile:profiles!bookings_user_id_fkey(full_name, email),
          opportunity:opportunities!bookings_opportunity_id_fkey(title)
        `)
        .in('opportunity_id', (opps || []).map(o => o.id))
        .order('created_at', { ascending: false })
        .limit(5);

      if (apps) {
        setRecentApplications(apps as ApplicationWithDetails[]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;
    
    setSubmitting(true);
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

      toast({
        title: language === 'ar' ? 'تمت الإضافة' : 'Added',
        description: language === 'ar' ? 'تم إضافة الفرصة بنجاح' : 'Opportunity added successfully',
      });
      setIsAddDialogOpen(false);
      fetchData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل إضافة الفرصة' : 'Failed to add opportunity',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const updateApplicationStatus = async (id: string, status: 'confirmed' | 'cancelled') => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: language === 'ar' ? 'تم التحديث' : 'Updated',
        description: language === 'ar' 
          ? (status === 'confirmed' ? 'تم قبول الطلب' : 'تم رفض الطلب')
          : (status === 'confirmed' ? 'Application accepted' : 'Application rejected'),
      });
      fetchData();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        variant: 'destructive',
      });
    }
  };

  const totalApplicants = opportunities.reduce((sum, opp) => sum + (opp.max_spots - opp.available_spots), 0);
  const totalSpots = opportunities.reduce((sum, opp) => sum + opp.available_spots, 0);

  if (loading) {
    return (
      <DashboardLayout role="organization">
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="organization">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <Building2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                {language === 'ar' ? 'مرحباً' : 'Welcome'}, {profile?.full_name || (language === 'ar' ? 'مؤسسة' : 'Company')}! 🏢
              </h1>
              <p className="text-muted-foreground">
                {language === 'ar' ? 'إدارة فرص التربص والمتقدمين' : 'Manage internships and applicants'}
              </p>
            </div>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mx-2" />
                {language === 'ar' ? 'إضافة فرصة' : 'Add Opportunity'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {language === 'ar' ? 'إضافة فرصة تربص جديدة' : 'Add new internship'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>{language === 'ar' ? 'العنوان' : 'Title'}</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder={language === 'ar' ? 'عنوان الفرصة' : 'Opportunity title'}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{language === 'ar' ? 'الوصف' : 'Description'}</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>{language === 'ar' ? 'المجال' : 'Domain'}</Label>
                    <Select value={formData.domain} onValueChange={(v) => setFormData({ ...formData, domain: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {domains.map((d) => (
                          <SelectItem key={d.ar} value={d.ar}>{language === 'ar' ? d.ar : d.en}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>{language === 'ar' ? 'المدينة' : 'City'}</Label>
                    <Select value={formData.city} onValueChange={(v) => setFormData({ ...formData, city: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {cities.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="grid gap-2">
                    <Label>{language === 'ar' ? 'النوع' : 'Type'}</Label>
                    <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {types.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            {language === 'ar' ? t.label.ar : t.label.en}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>{language === 'ar' ? 'المدة (أسابيع)' : 'Duration (weeks)'}</Label>
                    <Input
                      type="number"
                      min={1}
                      value={formData.duration_weeks}
                      onChange={(e) => setFormData({ ...formData, duration_weeks: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>{language === 'ar' ? 'الأماكن' : 'Spots'}</Label>
                    <Input
                      type="number"
                      min={1}
                      value={formData.max_spots}
                      onChange={(e) => setFormData({ ...formData, max_spots: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <Button type="submit" disabled={submitting}>
                  {submitting 
                    ? (language === 'ar' ? 'جاري الإضافة...' : 'Adding...') 
                    : (language === 'ar' ? 'إضافة الفرصة' : 'Add Opportunity')}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'الفرص المنشورة' : 'Published'}
              </CardTitle>
              <Briefcase className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{opportunities.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'المتقدمون' : 'Applicants'}
              </CardTitle>
              <Users className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalApplicants}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'الأماكن المتبقية' : 'Available Spots'}
              </CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{totalSpots}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === 'ar' ? 'معدل الملء' : 'Fill Rate'}
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {opportunities.length > 0 
                  ? Math.round((totalApplicants / opportunities.reduce((sum, o) => sum + o.max_spots, 1)) * 100) 
                  : 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Applications & Opportunities */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Applications */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                {language === 'ar' ? 'آخر الطلبات' : 'Recent Applications'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentApplications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {language === 'ar' ? 'لا توجد طلبات بعد' : 'No applications yet'}
                </div>
              ) : (
                <div className="space-y-3">
                  {recentApplications.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <p className="font-medium">{app.profile?.full_name || 'طالب'}</p>
                        <p className="text-sm text-muted-foreground">{app.opportunity?.title}</p>
                      </div>
                      {app.status === 'pending' ? (
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateApplicationStatus(app.id, 'confirmed')}
                          >
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateApplicationStatus(app.id, 'cancelled')}
                          >
                            <XCircle className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ) : (
                        <Badge variant={app.status === 'confirmed' ? 'default' : 'secondary'}>
                          {app.status === 'confirmed' 
                            ? (language === 'ar' ? 'مقبول' : 'Accepted')
                            : (language === 'ar' ? 'مرفوض' : 'Rejected')}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Opportunities List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                {language === 'ar' ? 'فرصك المنشورة' : 'Your Opportunities'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {opportunities.length === 0 ? (
                <div className="text-center py-8">
                  <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground mb-4">
                    {language === 'ar' ? 'لم تنشر أي فرص بعد' : 'No opportunities published'}
                  </p>
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="h-4 w-4 mx-2" />
                    {language === 'ar' ? 'إضافة فرصة' : 'Add Opportunity'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {opportunities.slice(0, 5).map((opp) => (
                    <div key={opp.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                      <div>
                        <p className="font-medium">{opp.title}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <MapPin className="h-3 w-3" /> {opp.city}
                          <Users className="h-3 w-3 mx-1" /> {opp.max_spots - opp.available_spots}/{opp.max_spots}
                        </p>
                      </div>
                      <Badge variant={opp.is_active ? 'default' : 'secondary'}>
                        {opp.is_active 
                          ? (language === 'ar' ? 'نشطة' : 'Active') 
                          : (language === 'ar' ? 'غير نشطة' : 'Inactive')}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
