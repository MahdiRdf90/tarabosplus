import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, MapPin, Users } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ExportDropdown from "./ExportDropdown";
import { 
  exportOpportunitiesToPDF, 
  exportToExcel, 
  prepareOpportunitiesForExcel,
  opportunityExportColumns 
} from "@/utils/exportUtils";

interface Opportunity {
  id: string;
  title: string;
  description: string | null;
  domain: string;
  city: string;
  type: string;
  duration_weeks: number | null;
  max_spots: number | null;
  available_spots: number | null;
  price: number | null;
  is_active: boolean | null;
  start_date: string | null;
  end_date: string | null;
  created_at: string | null;
}

interface AdminCoursesTabProps {
  opportunities: Opportunity[];
  onRefresh: () => void;
}

const DOMAINS = [
  { value: 'technology', ar: 'تكنولوجيا', en: 'Technology' },
  { value: 'healthcare', ar: 'صحة', en: 'Healthcare' },
  { value: 'business', ar: 'أعمال', en: 'Business' },
  { value: 'engineering', ar: 'هندسة', en: 'Engineering' },
  { value: 'education', ar: 'تعليم', en: 'Education' },
  { value: 'arts', ar: 'فنون', en: 'Arts' },
];

const CITIES = [
  { value: 'algiers', ar: 'الجزائر', en: 'Algiers' },
  { value: 'oran', ar: 'وهران', en: 'Oran' },
  { value: 'constantine', ar: 'قسنطينة', en: 'Constantine' },
  { value: 'annaba', ar: 'عنابة', en: 'Annaba' },
  { value: 'setif', ar: 'سطيف', en: 'Setif' },
];

const TYPES = [
  { value: 'internship', ar: 'تربص', en: 'Internship' },
  { value: 'training', ar: 'تدريب عملي', en: 'Training' },
  { value: 'professional', ar: 'تكوين مهني', en: 'Professional Training' },
];

export default function AdminCoursesTab({ opportunities, onRefresh }: AdminCoursesTabProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    domain: '',
    city: '',
    type: 'internship',
    duration_weeks: 4,
    max_spots: 10,
    price: 0,
    start_date: '',
    end_date: '',
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      domain: '',
      city: '',
      type: 'internship',
      duration_weeks: 4,
      max_spots: 10,
      price: 0,
      start_date: '',
      end_date: '',
    });
    setEditingId(null);
  };

  const handleEdit = (opp: Opportunity) => {
    setFormData({
      title: opp.title,
      description: opp.description || '',
      domain: opp.domain,
      city: opp.city,
      type: opp.type,
      duration_weeks: opp.duration_weeks || 4,
      max_spots: opp.max_spots || 10,
      price: opp.price || 0,
      start_date: opp.start_date || '',
      end_date: opp.end_date || '',
    });
    setEditingId(opp.id);
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.domain || !formData.city) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill all required fields',
        variant: 'destructive'
      });
      return;
    }

    setLoading(true);
    try {
      const data = {
        title: formData.title,
        description: formData.description,
        domain: formData.domain,
        city: formData.city,
        type: formData.type,
        duration_weeks: formData.duration_weeks,
        max_spots: formData.max_spots,
        available_spots: formData.max_spots,
        price: formData.price,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        is_active: true,
      };

      if (editingId) {
        const { error } = await supabase
          .from('opportunities')
          .update(data)
          .eq('id', editingId);
        
        if (error) throw error;
        toast({
          title: language === 'ar' ? 'تم التحديث' : 'Updated',
          description: language === 'ar' ? 'تم تحديث الدورة بنجاح' : 'Course updated successfully'
        });
      } else {
        const { error } = await supabase
          .from('opportunities')
          .insert(data);
        
        if (error) throw error;
        toast({
          title: language === 'ar' ? 'تمت الإضافة' : 'Added',
          description: language === 'ar' ? 'تمت إضافة الدورة بنجاح' : 'Course added successfully'
        });
      }

      setIsDialogOpen(false);
      resetForm();
      onRefresh();
    } catch (error: any) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('opportunities')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      toast({
        title: language === 'ar' ? 'تم الحذف' : 'Deleted',
        description: language === 'ar' ? 'تم حذف الدورة بنجاح' : 'Course deleted successfully'
      });
      onRefresh();
    } catch (error: any) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean | null) => {
    try {
      const { error } = await supabase
        .from('opportunities')
        .update({ is_active: !currentStatus })
        .eq('id', id);
      
      if (error) throw error;
      onRefresh();
    } catch (error: any) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const filteredOpportunities = opportunities.filter(opp =>
    opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opp.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opp.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTypeLabel = (type: string) => {
    const t = TYPES.find(t => t.value === type);
    return t ? (language === 'ar' ? t.ar : t.en) : type;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            {language === 'ar' ? 'إدارة الدورات والتربصات' : 'Manage Courses & Internships'}
            <Badge variant="secondary">{opportunities.length}</Badge>
          </CardTitle>
          <div className="flex gap-2 w-full sm:w-auto flex-wrap">
            <Input
              placeholder={language === 'ar' ? 'ابحث...' : 'Search...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-48"
            />
            <ExportDropdown
              columns={opportunityExportColumns}
              tabKey="opportunities"
              previewData={filteredOpportunities}
              onExportPDF={(cols) => exportOpportunitiesToPDF(filteredOpportunities, language, {
                active: opportunities.filter(o => o.is_active).length,
                total: opportunities.length
              })}
              onExportExcel={(cols) => exportToExcel(
                prepareOpportunitiesForExcel(filteredOpportunities, language, cols),
                language === 'ar' ? 'تقرير-الفرص' : 'opportunities-report',
                language === 'ar' ? 'الفرص' : 'Opportunities'
              )}
              disabled={filteredOpportunities.length === 0}
            />
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mx-1" />
                  {language === 'ar' ? 'إضافة' : 'Add'}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingId 
                      ? (language === 'ar' ? 'تعديل الدورة' : 'Edit Course')
                      : (language === 'ar' ? 'إضافة دورة جديدة' : 'Add New Course')}
                  </DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'العنوان' : 'Title'} *</Label>
                      <Input
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder={language === 'ar' ? 'عنوان الدورة' : 'Course title'}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'النوع' : 'Type'} *</Label>
                      <Select value={formData.type} onValueChange={(v) => setFormData(prev => ({ ...prev, type: v }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TYPES.map(t => (
                            <SelectItem key={t.value} value={t.value}>
                              {language === 'ar' ? t.ar : t.en}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>{language === 'ar' ? 'الوصف' : 'Description'}</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder={language === 'ar' ? 'وصف الدورة' : 'Course description'}
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'المجال' : 'Domain'} *</Label>
                      <Select value={formData.domain} onValueChange={(v) => setFormData(prev => ({ ...prev, domain: v }))}>
                        <SelectTrigger>
                          <SelectValue placeholder={language === 'ar' ? 'اختر المجال' : 'Select domain'} />
                        </SelectTrigger>
                        <SelectContent>
                          {DOMAINS.map(d => (
                            <SelectItem key={d.value} value={d.value}>
                              {language === 'ar' ? d.ar : d.en}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'المدينة' : 'City'} *</Label>
                      <Select value={formData.city} onValueChange={(v) => setFormData(prev => ({ ...prev, city: v }))}>
                        <SelectTrigger>
                          <SelectValue placeholder={language === 'ar' ? 'اختر المدينة' : 'Select city'} />
                        </SelectTrigger>
                        <SelectContent>
                          {CITIES.map(c => (
                            <SelectItem key={c.value} value={c.value}>
                              {language === 'ar' ? c.ar : c.en}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'المدة (أسابيع)' : 'Duration (weeks)'}</Label>
                      <Input
                        type="number"
                        value={formData.duration_weeks}
                        onChange={(e) => setFormData(prev => ({ ...prev, duration_weeks: parseInt(e.target.value) || 0 }))}
                        min={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'عدد المقاعد' : 'Max Spots'}</Label>
                      <Input
                        type="number"
                        value={formData.max_spots}
                        onChange={(e) => setFormData(prev => ({ ...prev, max_spots: parseInt(e.target.value) || 0 }))}
                        min={1}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'السعر (دج)' : 'Price (DZD)'}</Label>
                      <Input
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData(prev => ({ ...prev, price: parseInt(e.target.value) || 0 }))}
                        min={0}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'تاريخ البدء' : 'Start Date'}</Label>
                      <Input
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>{language === 'ar' ? 'تاريخ الانتهاء' : 'End Date'}</Label>
                      <Input
                        type="date"
                        value={formData.end_date}
                        onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                      />
                    </div>
                  </div>

                  <Button onClick={handleSubmit} disabled={loading} className="w-full">
                    {loading 
                      ? (language === 'ar' ? 'جاري الحفظ...' : 'Saving...')
                      : (editingId 
                          ? (language === 'ar' ? 'تحديث' : 'Update')
                          : (language === 'ar' ? 'إضافة' : 'Add'))}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'العنوان' : 'Title'}</TableHead>
                <TableHead>{language === 'ar' ? 'النوع' : 'Type'}</TableHead>
                <TableHead>{language === 'ar' ? 'المجال' : 'Domain'}</TableHead>
                <TableHead>{language === 'ar' ? 'المدينة' : 'City'}</TableHead>
                <TableHead>{language === 'ar' ? 'المقاعد' : 'Spots'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                <TableHead>{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOpportunities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {language === 'ar' ? 'لا توجد دورات' : 'No courses found'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredOpportunities.map((opp) => (
                  <TableRow key={opp.id}>
                    <TableCell className="font-medium max-w-48 truncate">{opp.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{getTypeLabel(opp.type)}</Badge>
                    </TableCell>
                    <TableCell>{opp.domain}</TableCell>
                    <TableCell className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {opp.city}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {opp.available_spots}/{opp.max_spots}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={opp.is_active ? 'default' : 'secondary'}
                        className="cursor-pointer"
                        onClick={() => toggleActive(opp.id, opp.is_active)}
                      >
                        {opp.is_active 
                          ? (language === 'ar' ? 'نشط' : 'Active')
                          : (language === 'ar' ? 'معطل' : 'Inactive')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(opp)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(opp.id)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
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
  );
}
