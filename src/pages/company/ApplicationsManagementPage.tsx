import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Users, Search, Filter, CheckCircle2, XCircle, Eye, 
  Calendar, Mail, GraduationCap, MapPin, Loader2, RefreshCw,
  Download, FileText, UserCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { exportToExcel } from "@/utils/exportUtils";

interface Application {
  id: string;
  status: string;
  created_at: string;
  notes: string | null;
  booking_date: string | null;
  profile: {
    id: string;
    full_name: string;
    email: string;
    city: string | null;
    education_level: string | null;
    field_of_study: string | null;
    phone: string | null;
  } | null;
  opportunity: {
    id: string;
    title: string;
    domain: string;
    type: string;
  } | null;
}

export default function ApplicationsManagementPage() {
  const { language } = useLanguage();
  const { profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");

  useEffect(() => {
    document.title = language === 'ar' ? 'إدارة الطلبات | تربص بلس' : 'Applications Management | Taraboss Plus';
    if (profile?.id) {
      fetchApplications();
    }
  }, [profile?.id, language]);

  const fetchApplications = async () => {
    if (!profile?.id) return;
    setRefreshing(true);
    try {
      // Get company's opportunities first
      const { data: opps } = await supabase
        .from('opportunities')
        .select('id')
        .eq('organization_id', profile.id);

      if (!opps || opps.length === 0) {
        setApplications([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const oppIds = opps.map(o => o.id);

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id, status, created_at, notes, booking_date,
          profile:profiles!bookings_user_id_fkey(id, full_name, email, city, education_level, field_of_study, phone),
          opportunity:opportunities!bookings_opportunity_id_fkey(id, title, domain, type)
        `)
        .in('opportunity_id', oppIds)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApplications(data as Application[]);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'فشل تحميل الطلبات' : 'Failed to load applications',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const updateStatus = async (id: string, status: 'confirmed' | 'cancelled' | 'completed') => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: language === 'ar' ? 'تم التحديث' : 'Updated',
        description: language === 'ar' 
          ? (status === 'confirmed' ? 'تم قبول الطلب' : status === 'completed' ? 'تم إكمال الطلب' : 'تم رفض الطلب')
          : (status === 'confirmed' ? 'Application accepted' : status === 'completed' ? 'Application completed' : 'Application rejected'),
      });
      fetchApplications();
    } catch (error) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        variant: 'destructive',
      });
    }
  };

  // Filter applications
  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.profile?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.opportunity?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesDomain = domainFilter === 'all' || app.opportunity?.domain === domainFilter;
    
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const appDate = new Date(app.created_at);
      const now = new Date();
      if (dateFilter === 'today') {
        matchesDate = appDate.toDateString() === now.toDateString();
      } else if (dateFilter === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        matchesDate = appDate >= weekAgo;
      } else if (dateFilter === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        matchesDate = appDate >= monthAgo;
      }
    }
    
    return matchesSearch && matchesStatus && matchesDomain && matchesDate;
  });

  // Get unique domains
  const domains = [...new Set(applications.map(a => a.opportunity?.domain).filter(Boolean))];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; label: { ar: string; en: string } }> = {
      pending: { variant: 'secondary', label: { ar: 'معلق', en: 'Pending' } },
      confirmed: { variant: 'default', label: { ar: 'مقبول', en: 'Accepted' } },
      completed: { variant: 'default', label: { ar: 'مكتمل', en: 'Completed' } },
      cancelled: { variant: 'destructive', label: { ar: 'مرفوض', en: 'Rejected' } },
    };
    const config = variants[status] || variants.pending;
    return (
      <Badge variant={config.variant}>
        {language === 'ar' ? config.label.ar : config.label.en}
      </Badge>
    );
  };

  const exportApplications = () => {
    const data = filteredApplications.map(app => ({
      [language === 'ar' ? 'الاسم' : 'Name']: app.profile?.full_name || '-',
      [language === 'ar' ? 'البريد' : 'Email']: app.profile?.email || '-',
      [language === 'ar' ? 'الهاتف' : 'Phone']: app.profile?.phone || '-',
      [language === 'ar' ? 'المدينة' : 'City']: app.profile?.city || '-',
      [language === 'ar' ? 'التخصص' : 'Field']: app.profile?.field_of_study || '-',
      [language === 'ar' ? 'الفرصة' : 'Opportunity']: app.opportunity?.title || '-',
      [language === 'ar' ? 'المجال' : 'Domain']: app.opportunity?.domain || '-',
      [language === 'ar' ? 'الحالة' : 'Status']: app.status,
      [language === 'ar' ? 'التاريخ' : 'Date']: new Date(app.created_at).toLocaleDateString(),
    }));
    exportToExcel(data, language === 'ar' ? 'الطلبات' : 'applications', language === 'ar' ? 'الطلبات' : 'Applications');
    toast({
      title: language === 'ar' ? 'تم التصدير' : 'Exported',
      description: language === 'ar' ? 'تم تصدير الطلبات بنجاح' : 'Applications exported successfully',
    });
  };

  // Stats
  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    confirmed: applications.filter(a => a.status === 'confirmed').length,
    completed: applications.filter(a => a.status === 'completed').length,
    cancelled: applications.filter(a => a.status === 'cancelled').length,
  };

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
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              {language === 'ar' ? 'إدارة الطلبات' : 'Applications Management'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'ar' ? 'مراجعة وإدارة طلبات المتقدمين' : 'Review and manage applicant requests'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={fetchApplications} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 mx-1 ${refreshing ? 'animate-spin' : ''}`} />
              {language === 'ar' ? 'تحديث' : 'Refresh'}
            </Button>
            <Button variant="outline" onClick={exportApplications}>
              <Download className="w-4 h-4 mx-1" />
              {language === 'ar' ? 'تصدير' : 'Export'}
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-sm text-muted-foreground">{language === 'ar' ? 'الإجمالي' : 'Total'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-yellow-500">{stats.pending}</div>
              <p className="text-sm text-muted-foreground">{language === 'ar' ? 'معلق' : 'Pending'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-blue-500">{stats.confirmed}</div>
              <p className="text-sm text-muted-foreground">{language === 'ar' ? 'مقبول' : 'Accepted'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-green-500">{stats.completed}</div>
              <p className="text-sm text-muted-foreground">{language === 'ar' ? 'مكتمل' : 'Completed'}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-destructive">{stats.cancelled}</div>
              <p className="text-sm text-muted-foreground">{language === 'ar' ? 'مرفوض' : 'Rejected'}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              {language === 'ar' ? 'الفلترة والبحث' : 'Filter & Search'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="relative">
                <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={language === 'ar' ? 'بحث...' : 'Search...'}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={language === 'ar' ? 'الحالة' : 'Status'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === 'ar' ? 'الكل' : 'All'}</SelectItem>
                  <SelectItem value="pending">{language === 'ar' ? 'معلق' : 'Pending'}</SelectItem>
                  <SelectItem value="confirmed">{language === 'ar' ? 'مقبول' : 'Accepted'}</SelectItem>
                  <SelectItem value="completed">{language === 'ar' ? 'مكتمل' : 'Completed'}</SelectItem>
                  <SelectItem value="cancelled">{language === 'ar' ? 'مرفوض' : 'Rejected'}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={domainFilter} onValueChange={setDomainFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={language === 'ar' ? 'المجال' : 'Domain'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === 'ar' ? 'الكل' : 'All'}</SelectItem>
                  {domains.map(domain => (
                    <SelectItem key={domain} value={domain!}>{domain}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger>
                  <SelectValue placeholder={language === 'ar' ? 'الفترة' : 'Period'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{language === 'ar' ? 'الكل' : 'All'}</SelectItem>
                  <SelectItem value="today">{language === 'ar' ? 'اليوم' : 'Today'}</SelectItem>
                  <SelectItem value="week">{language === 'ar' ? 'هذا الأسبوع' : 'This Week'}</SelectItem>
                  <SelectItem value="month">{language === 'ar' ? 'هذا الشهر' : 'This Month'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Applications Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{language === 'ar' ? 'الطلبات' : 'Applications'}</span>
              <Badge variant="secondary">{filteredApplications.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{language === 'ar' ? 'المتقدم' : 'Applicant'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الفرصة' : 'Opportunity'}</TableHead>
                    <TableHead>{language === 'ar' ? 'المجال' : 'Domain'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                    <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                    <TableHead>{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {language === 'ar' ? 'لا توجد طلبات' : 'No applications found'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredApplications.map((app) => (
                      <TableRow key={app.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{app.profile?.full_name || '-'}</p>
                            <p className="text-sm text-muted-foreground">{app.profile?.email}</p>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-48 truncate">
                          {app.opportunity?.title || '-'}
                        </TableCell>
                        <TableCell>{app.opportunity?.domain || '-'}</TableCell>
                        <TableCell>{getStatusBadge(app.status)}</TableCell>
                        <TableCell>
                          {new Date(app.created_at).toLocaleDateString(
                            language === 'ar' ? 'ar-DZ' : 'en-US'
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => navigate(`/company/student/${app.profile?.id}`)}
                              title={language === 'ar' ? 'عرض الملف الشخصي' : 'View Profile'}
                            >
                              <UserCircle className="h-4 w-4 text-primary" />
                            </Button>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button size="sm" variant="ghost" onClick={() => setSelectedApplication(app)}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-lg">
                                <DialogHeader>
                                  <DialogTitle>
                                    {language === 'ar' ? 'تفاصيل الطلب' : 'Application Details'}
                                  </DialogTitle>
                                </DialogHeader>
                                {selectedApplication && (
                                  <div className="space-y-4">
                                    <div className="grid gap-3">
                                      <div className="flex items-center gap-2">
                                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-medium">{selectedApplication.profile?.full_name}</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span>{selectedApplication.profile?.email}</span>
                                      </div>
                                      {selectedApplication.profile?.city && (
                                        <div className="flex items-center gap-2">
                                          <MapPin className="h-4 w-4 text-muted-foreground" />
                                          <span>{selectedApplication.profile.city}</span>
                                        </div>
                                      )}
                                      <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span>{new Date(selectedApplication.created_at).toLocaleDateString()}</span>
                                      </div>
                                    </div>
                                    <div className="p-3 bg-muted rounded-lg">
                                      <p className="text-sm font-medium mb-1">{language === 'ar' ? 'الفرصة' : 'Opportunity'}</p>
                                      <p>{selectedApplication.opportunity?.title}</p>
                                      <p className="text-sm text-muted-foreground">
                                        {selectedApplication.opportunity?.domain} • {selectedApplication.opportunity?.type}
                                      </p>
                                    </div>
                                    {selectedApplication.profile?.education_level && (
                                      <div className="p-3 bg-muted rounded-lg">
                                        <p className="text-sm font-medium mb-1">{language === 'ar' ? 'المستوى التعليمي' : 'Education'}</p>
                                        <p>{selectedApplication.profile.education_level}</p>
                                        {selectedApplication.profile.field_of_study && (
                                          <p className="text-sm text-muted-foreground">{selectedApplication.profile.field_of_study}</p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                            {app.status === 'pending' && (
                              <>
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => updateStatus(app.id, 'confirmed')}
                                >
                                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="ghost"
                                  onClick={() => updateStatus(app.id, 'cancelled')}
                                >
                                  <XCircle className="h-4 w-4 text-destructive" />
                                </Button>
                              </>
                            )}
                            {app.status === 'confirmed' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => updateStatus(app.id, 'completed')}
                              >
                                {language === 'ar' ? 'إكمال' : 'Complete'}
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
