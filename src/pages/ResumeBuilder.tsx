import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import HeroSection from "@/components/shared/HeroSection";
import AnimatedSection from "@/components/shared/AnimatedSection";
import { FileText, Download, Eye, Plus, Trash2, Sparkles, Layout, Save, Loader2, FolderOpen, Share2, Link2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import guidanceHero from "@/assets/guidance-hero.png";

interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  summary: string;
  education: Array<{ degree: string; school: string; year: string }>;
  experience: Array<{ title: string; company: string; duration: string; description: string }>;
  skills: string[];
  languages: Array<{ language: string; level: string }>;
}

interface SavedResume {
  id: string;
  title: string;
  template: string;
  resume_data: ResumeData;
  created_at: string;
  updated_at: string;
}

const initialData: ResumeData = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  summary: "",
  education: [{ degree: "", school: "", year: "" }],
  experience: [{ title: "", company: "", duration: "", description: "" }],
  skills: [],
  languages: [{ language: "", level: "" }],
};

const templates = [
  { id: "professional", name: { ar: "احترافي", en: "Professional" }, color: "primary" },
  { id: "modern", name: { ar: "عصري", en: "Modern" }, color: "violet" },
  { id: "minimal", name: { ar: "بسيط", en: "Minimal" }, color: "slate" },
  { id: "creative", name: { ar: "إبداعي", en: "Creative" }, color: "pink" },
  { id: "academic", name: { ar: "أكاديمي", en: "Academic" }, color: "amber" },
  { id: "executive", name: { ar: "تنفيذي", en: "Executive" }, color: "gray" },
];

export default function ResumeBuilder() {
  const { language } = useLanguage();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const resumeRef = useRef<HTMLDivElement>(null);
  
  const [data, setData] = useState<ResumeData>(() => ({
    ...initialData,
    fullName: profile?.full_name || "",
    email: profile?.email || "",
    phone: profile?.phone || "",
    address: profile?.city || "",
    skills: profile?.skills || [],
  }));
  
  const [selectedTemplate, setSelectedTemplate] = useState("professional");
  const [newSkill, setNewSkill] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  const [currentResumeId, setCurrentResumeId] = useState<string | null>(null);
  const [resumeTitle, setResumeTitle] = useState("");

  // Load saved resumes on mount
  useEffect(() => {
    if (user) {
      loadSavedResumes();
    }
  }, [user]);

  const loadSavedResumes = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data: resumes, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });
      
      if (error) throw error;
      setSavedResumes((resumes || []) as unknown as SavedResume[]);
    } catch (error) {
      console.error('Error loading resumes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveResume = async () => {
    if (!user) {
      toast({ 
        title: language === 'ar' ? 'يرجى تسجيل الدخول أولاً' : 'Please login first',
        variant: 'destructive'
      });
      return;
    }

    if (!data.fullName.trim()) {
      toast({ 
        title: language === 'ar' ? 'يرجى إدخال الاسم الكامل' : 'Please enter full name',
        variant: 'destructive'
      });
      return;
    }

    setIsSaving(true);
    try {
      const title = resumeTitle.trim() || `${data.fullName} - ${new Date().toLocaleDateString()}`;
      
      if (currentResumeId) {
        // Update existing resume
        const { error } = await supabase
          .from('resumes')
          .update({
            title,
            template: selectedTemplate,
            resume_data: JSON.parse(JSON.stringify(data)),
          })
          .eq('id', currentResumeId);
        
        if (error) throw error;
        toast({ title: language === 'ar' ? 'تم تحديث السيرة الذاتية' : 'Resume updated' });
      } else {
        // Create new resume
        const { data: newResume, error } = await supabase
          .from('resumes')
          .insert([{
            user_id: user.id,
            title,
            template: selectedTemplate,
            resume_data: JSON.parse(JSON.stringify(data)),
          }])
          .select()
          .single();
        
        if (error) throw error;
        setCurrentResumeId(newResume.id);
        toast({ title: language === 'ar' ? 'تم حفظ السيرة الذاتية' : 'Resume saved' });
      }
      
      await loadSavedResumes();
    } catch (error) {
      console.error('Error saving resume:', error);
      toast({ 
        title: language === 'ar' ? 'حدث خطأ أثناء الحفظ' : 'Error saving resume',
        variant: 'destructive'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const loadResume = (resume: SavedResume) => {
    setData(resume.resume_data);
    setSelectedTemplate(resume.template);
    setCurrentResumeId(resume.id);
    setResumeTitle(resume.title);
    toast({ title: language === 'ar' ? 'تم تحميل السيرة الذاتية' : 'Resume loaded' });
  };

  const deleteResume = async (resumeId: string) => {
    try {
      const { error } = await supabase
        .from('resumes')
        .delete()
        .eq('id', resumeId);
      
      if (error) throw error;
      
      if (currentResumeId === resumeId) {
        setCurrentResumeId(null);
        setResumeTitle("");
      }
      
      await loadSavedResumes();
      toast({ title: language === 'ar' ? 'تم حذف السيرة الذاتية' : 'Resume deleted' });
    } catch (error) {
      console.error('Error deleting resume:', error);
    }
  };

  const createNewResume = () => {
    setData({
      ...initialData,
      fullName: profile?.full_name || "",
      email: profile?.email || "",
      phone: profile?.phone || "",
      address: profile?.city || "",
      skills: profile?.skills || [],
    });
    setSelectedTemplate("professional");
    setCurrentResumeId(null);
    setResumeTitle("");
  };

  // Generate share link
  const generateShareLink = async () => {
    if (!currentResumeId || !user) {
      toast({ 
        title: language === 'ar' ? 'يرجى حفظ السيرة الذاتية أولاً' : 'Please save the resume first',
        variant: 'destructive'
      });
      return;
    }

    try {
      const shareId = crypto.randomUUID().slice(0, 8);
      
      const { error } = await supabase
        .from('resumes')
        .update({ share_id: shareId, is_public: true })
        .eq('id', currentResumeId);
      
      if (error) throw error;
      
      const shareUrl = `${window.location.origin}/resume/${shareId}`;
      await navigator.clipboard.writeText(shareUrl);
      
      toast({ title: language === 'ar' ? 'تم نسخ رابط المشاركة!' : 'Share link copied!' });
    } catch (error) {
      console.error('Error generating share link:', error);
      toast({ 
        title: language === 'ar' ? 'حدث خطأ' : 'Error occurred',
        variant: 'destructive'
      });
    }
  };

  const disableSharing = async () => {
    if (!currentResumeId) return;

    try {
      const { error } = await supabase
        .from('resumes')
        .update({ is_public: false, share_id: null })
        .eq('id', currentResumeId);
      
      if (error) throw error;
      toast({ title: language === 'ar' ? 'تم إلغاء المشاركة' : 'Sharing disabled' });
    } catch (error) {
      console.error('Error disabling sharing:', error);
    }
  };

  const labels = {
    ar: {
      title: "منشئ السيرة الذاتية",
      subtitle: "أنشئ سيرتك الذاتية الاحترافية بسهولة",
      editor: "تحرير",
      preview: "معاينة",
      templates: "القوالب",
      savedResumes: "السير المحفوظة",
      personal: "المعلومات الشخصية",
      fullName: "الاسم الكامل",
      email: "البريد الإلكتروني",
      phone: "الهاتف",
      address: "العنوان",
      summary: "نبذة عني",
      education: "التعليم",
      degree: "الشهادة",
      school: "المؤسسة",
      year: "السنة",
      experience: "الخبرة",
      jobTitle: "المسمى الوظيفي",
      company: "الشركة",
      duration: "المدة",
      description: "الوصف",
      skills: "المهارات",
      addSkill: "أضف مهارة",
      languages: "اللغات",
      language: "اللغة",
      level: "المستوى",
      add: "إضافة",
      remove: "حذف",
      exportPDF: "تصدير PDF",
      save: "حفظ",
      saving: "جاري الحفظ...",
      selectTemplate: "اختر قالباً",
      exporting: "جاري التصدير...",
      exportSuccess: "تم تصدير السيرة الذاتية بنجاح",
      fillRequired: "يرجى ملء الاسم الكامل على الأقل",
      resumeTitle: "عنوان السيرة الذاتية",
      newResume: "سيرة جديدة",
      noSavedResumes: "لا توجد سير ذاتية محفوظة",
      load: "تحميل",
      delete: "حذف",
      lastUpdated: "آخر تحديث",
    },
    en: {
      title: "Resume Builder",
      subtitle: "Create your professional resume easily",
      editor: "Editor",
      preview: "Preview",
      templates: "Templates",
      savedResumes: "Saved Resumes",
      personal: "Personal Information",
      fullName: "Full Name",
      email: "Email",
      phone: "Phone",
      address: "Address",
      summary: "About Me",
      education: "Education",
      degree: "Degree",
      school: "School",
      year: "Year",
      experience: "Experience",
      jobTitle: "Job Title",
      company: "Company",
      duration: "Duration",
      description: "Description",
      skills: "Skills",
      addSkill: "Add Skill",
      languages: "Languages",
      language: "Language",
      level: "Level",
      add: "Add",
      remove: "Remove",
      exportPDF: "Export PDF",
      save: "Save",
      saving: "Saving...",
      selectTemplate: "Select Template",
      exporting: "Exporting...",
      exportSuccess: "Resume exported successfully",
      fillRequired: "Please fill at least the full name",
      resumeTitle: "Resume Title",
      newResume: "New Resume",
      noSavedResumes: "No saved resumes",
      load: "Load",
      delete: "Delete",
      lastUpdated: "Last updated",
    },
  };

  const l = labels[language];
  const isRTL = language === "ar";

  const handleAddEducation = () => {
    setData({ ...data, education: [...data.education, { degree: "", school: "", year: "" }] });
  };

  const handleRemoveEducation = (index: number) => {
    setData({ ...data, education: data.education.filter((_, i) => i !== index) });
  };

  const handleAddExperience = () => {
    setData({ ...data, experience: [...data.experience, { title: "", company: "", duration: "", description: "" }] });
  };

  const handleRemoveExperience = (index: number) => {
    setData({ ...data, experience: data.experience.filter((_, i) => i !== index) });
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !data.skills.includes(newSkill.trim())) {
      setData({ ...data, skills: [...data.skills, newSkill.trim()] });
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setData({ ...data, skills: data.skills.filter((s) => s !== skill) });
  };

  const handleAddLanguage = () => {
    setData({ ...data, languages: [...data.languages, { language: "", level: "" }] });
  };

  const handleRemoveLanguage = (index: number) => {
    setData({ ...data, languages: data.languages.filter((_, i) => i !== index) });
  };

  const exportToPDF = async () => {
    if (!data.fullName.trim()) {
      toast({ title: l.fillRequired, variant: "destructive" });
      return;
    }

    if (!resumeRef.current) return;

    setIsExporting(true);
    try {
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${data.fullName.replace(/\s+/g, "_")}_CV.pdf`);

      toast({ title: l.exportSuccess });
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const getTemplateStyles = () => {
    switch (selectedTemplate) {
      case "modern":
        return "bg-gradient-to-br from-violet-50 to-white border-violet-200";
      case "minimal":
        return "bg-white border-slate-200";
      case "creative":
        return "bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 border-pink-200";
      case "academic":
        return "bg-gradient-to-br from-amber-50 to-white border-amber-200";
      case "executive":
        return "bg-gradient-to-br from-slate-100 to-slate-50 border-slate-300";
      default:
        return "bg-gradient-to-br from-primary/5 to-white border-primary/20";
    }
  };

  const getAccentColor = () => {
    switch (selectedTemplate) {
      case "modern":
        return "text-violet-600 border-violet-600";
      case "minimal":
        return "text-slate-700 border-slate-700";
      case "creative":
        return "text-pink-600 border-pink-600";
      case "academic":
        return "text-amber-700 border-amber-700";
      case "executive":
        return "text-slate-800 border-slate-800";
      default:
        return "text-primary border-primary";
    }
  };

  return (
    <div dir={isRTL ? "rtl" : "ltr"}>
      <section className="container mx-auto pt-6 px-4">
        <HeroSection
          image={guidanceHero}
          title={l.title}
          subtitle={l.subtitle}
          height="sm"
          overlay="gradient"
        >
          <div className="flex items-center gap-3 mt-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              {language === "ar" ? "قوالب جاهزة" : "Ready Templates"}
            </Badge>
            <Badge variant="secondary" className="flex items-center gap-1">
              <Download className="w-4 h-4" />
              {language === "ar" ? "تصدير PDF" : "PDF Export"}
            </Badge>
          </div>
        </HeroSection>
      </section>

      <section className="container mx-auto mt-8 px-4 pb-16">
        <Tabs defaultValue="editor" className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <TabsList>
              <TabsTrigger value="editor" className="gap-2">
                <FileText className="w-4 h-4" />
                {l.editor}
              </TabsTrigger>
              <TabsTrigger value="preview" className="gap-2">
                <Eye className="w-4 h-4" />
                {l.preview}
              </TabsTrigger>
              <TabsTrigger value="templates" className="gap-2">
                <Layout className="w-4 h-4" />
                {l.templates}
              </TabsTrigger>
              <TabsTrigger value="saved" className="gap-2">
                <FolderOpen className="w-4 h-4" />
                {l.savedResumes}
              </TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" onClick={createNewResume} className="gap-2">
                <Plus className="w-4 h-4" />
                {l.newResume}
              </Button>
              <Button variant="secondary" onClick={saveResume} disabled={isSaving} className="gap-2">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isSaving ? l.saving : l.save}
              </Button>
              {currentResumeId && (
                <Button variant="outline" onClick={generateShareLink} className="gap-2">
                  <Share2 className="w-4 h-4" />
                  {language === 'ar' ? 'مشاركة' : 'Share'}
                </Button>
              )}
              <Button onClick={exportToPDF} disabled={isExporting} className="gap-2">
                <Download className="w-4 h-4" />
                {isExporting ? l.exporting : l.exportPDF}
              </Button>
            </div>
          </div>

          {/* Resume Title Input */}
          {user && (
            <div className="flex items-center gap-4 max-w-md">
              <Label className="whitespace-nowrap">{l.resumeTitle}:</Label>
              <Input 
                value={resumeTitle} 
                onChange={(e) => setResumeTitle(e.target.value)}
                placeholder={data.fullName ? `${data.fullName} - CV` : l.resumeTitle}
              />
            </div>
          )}

          <TabsContent value="editor" className="space-y-6">
            {/* Personal Info */}
            <AnimatedSection animation="fade-up">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    {l.personal}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>{l.fullName}</Label>
                    <Input value={data.fullName} onChange={(e) => setData({ ...data, fullName: e.target.value })} />
                  </div>
                  <div>
                    <Label>{l.email}</Label>
                    <Input type="email" value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })} />
                  </div>
                  <div>
                    <Label>{l.phone}</Label>
                    <Input value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })} />
                  </div>
                  <div>
                    <Label>{l.address}</Label>
                    <Input value={data.address} onChange={(e) => setData({ ...data, address: e.target.value })} />
                  </div>
                  <div className="md:col-span-2">
                    <Label>{l.summary}</Label>
                    <Textarea value={data.summary} onChange={(e) => setData({ ...data, summary: e.target.value })} rows={3} />
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Education */}
            <AnimatedSection animation="fade-up" delay={0.1}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>{l.education}</CardTitle>
                  <Button variant="outline" size="sm" onClick={handleAddEducation}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.education.map((edu, index) => (
                    <div key={index} className="grid md:grid-cols-4 gap-3 items-end">
                      <div>
                        <Label>{l.degree}</Label>
                        <Input
                          value={edu.degree}
                          onChange={(e) => {
                            const newEdu = [...data.education];
                            newEdu[index].degree = e.target.value;
                            setData({ ...data, education: newEdu });
                          }}
                        />
                      </div>
                      <div>
                        <Label>{l.school}</Label>
                        <Input
                          value={edu.school}
                          onChange={(e) => {
                            const newEdu = [...data.education];
                            newEdu[index].school = e.target.value;
                            setData({ ...data, education: newEdu });
                          }}
                        />
                      </div>
                      <div>
                        <Label>{l.year}</Label>
                        <Input
                          value={edu.year}
                          onChange={(e) => {
                            const newEdu = [...data.education];
                            newEdu[index].year = e.target.value;
                            setData({ ...data, education: newEdu });
                          }}
                        />
                      </div>
                      {data.education.length > 1 && (
                        <Button variant="destructive" size="icon" onClick={() => handleRemoveEducation(index)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Experience */}
            <AnimatedSection animation="fade-up" delay={0.2}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>{l.experience}</CardTitle>
                  <Button variant="outline" size="sm" onClick={handleAddExperience}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.experience.map((exp, index) => (
                    <div key={index} className="space-y-3 pb-4 border-b last:border-0">
                      <div className="grid md:grid-cols-3 gap-3">
                        <div>
                          <Label>{l.jobTitle}</Label>
                          <Input
                            value={exp.title}
                            onChange={(e) => {
                              const newExp = [...data.experience];
                              newExp[index].title = e.target.value;
                              setData({ ...data, experience: newExp });
                            }}
                          />
                        </div>
                        <div>
                          <Label>{l.company}</Label>
                          <Input
                            value={exp.company}
                            onChange={(e) => {
                              const newExp = [...data.experience];
                              newExp[index].company = e.target.value;
                              setData({ ...data, experience: newExp });
                            }}
                          />
                        </div>
                        <div>
                          <Label>{l.duration}</Label>
                          <Input
                            value={exp.duration}
                            onChange={(e) => {
                              const newExp = [...data.experience];
                              newExp[index].duration = e.target.value;
                              setData({ ...data, experience: newExp });
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <Label>{l.description}</Label>
                          <Textarea
                            value={exp.description}
                            onChange={(e) => {
                              const newExp = [...data.experience];
                              newExp[index].description = e.target.value;
                              setData({ ...data, experience: newExp });
                            }}
                            rows={2}
                          />
                        </div>
                        {data.experience.length > 1 && (
                          <Button variant="destructive" size="icon" className="mt-6" onClick={() => handleRemoveExperience(index)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Skills */}
            <AnimatedSection animation="fade-up" delay={0.3}>
              <Card>
                <CardHeader>
                  <CardTitle>{l.skills}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder={l.addSkill}
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
                    />
                    <Button onClick={handleAddSkill}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="gap-1 px-3 py-1">
                        {skill}
                        <button onClick={() => handleRemoveSkill(skill)} className="ml-1 hover:text-destructive">
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Languages */}
            <AnimatedSection animation="fade-up" delay={0.4}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>{l.languages}</CardTitle>
                  <Button variant="outline" size="sm" onClick={handleAddLanguage}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {data.languages.map((lang, index) => (
                    <div key={index} className="grid grid-cols-3 gap-3 items-end">
                      <div>
                        <Label>{l.language}</Label>
                        <Input
                          value={lang.language}
                          onChange={(e) => {
                            const newLangs = [...data.languages];
                            newLangs[index].language = e.target.value;
                            setData({ ...data, languages: newLangs });
                          }}
                        />
                      </div>
                      <div>
                        <Label>{l.level}</Label>
                        <Input
                          value={lang.level}
                          onChange={(e) => {
                            const newLangs = [...data.languages];
                            newLangs[index].level = e.target.value;
                            setData({ ...data, languages: newLangs });
                          }}
                        />
                      </div>
                      {data.languages.length > 1 && (
                        <Button variant="destructive" size="icon" onClick={() => handleRemoveLanguage(index)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </AnimatedSection>
          </TabsContent>

          <TabsContent value="preview">
            <AnimatedSection animation="fade-up">
              <div className="flex justify-center">
                <div
                  ref={resumeRef}
                  className={`w-full max-w-[210mm] min-h-[297mm] p-8 border-2 rounded-lg shadow-lg ${getTemplateStyles()}`}
                  style={{ fontFamily: "Inter, Cairo, sans-serif" }}
                >
                  {/* Header */}
                  <div className={`text-center pb-6 border-b-2 ${getAccentColor()}`}>
                    <h1 className="text-3xl font-bold mb-2">{data.fullName || (language === "ar" ? "اسمك هنا" : "Your Name")}</h1>
                    <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground flex-wrap">
                      {data.email && <span>{data.email}</span>}
                      {data.phone && <span>• {data.phone}</span>}
                      {data.address && <span>• {data.address}</span>}
                    </div>
                  </div>

                  {/* Summary */}
                  {data.summary && (
                    <div className="mt-6">
                      <h2 className={`text-lg font-semibold mb-2 ${getAccentColor().split(" ")[0]}`}>
                        {language === "ar" ? "نبذة عني" : "About Me"}
                      </h2>
                      <p className="text-sm leading-relaxed">{data.summary}</p>
                    </div>
                  )}

                  {/* Education */}
                  {data.education.some((e) => e.degree || e.school) && (
                    <div className="mt-6">
                      <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                        {language === "ar" ? "التعليم" : "Education"}
                      </h2>
                      {data.education.map(
                        (edu, index) =>
                          (edu.degree || edu.school) && (
                            <div key={index} className="mb-2">
                              <div className="flex justify-between">
                                <span className="font-medium">{edu.degree}</span>
                                <span className="text-sm text-muted-foreground">{edu.year}</span>
                              </div>
                              <span className="text-sm text-muted-foreground">{edu.school}</span>
                            </div>
                          )
                      )}
                    </div>
                  )}

                  {/* Experience */}
                  {data.experience.some((e) => e.title || e.company) && (
                    <div className="mt-6">
                      <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                        {language === "ar" ? "الخبرة" : "Experience"}
                      </h2>
                      {data.experience.map(
                        (exp, index) =>
                          (exp.title || exp.company) && (
                            <div key={index} className="mb-3">
                              <div className="flex justify-between">
                                <span className="font-medium">{exp.title}</span>
                                <span className="text-sm text-muted-foreground">{exp.duration}</span>
                              </div>
                              <span className="text-sm text-muted-foreground">{exp.company}</span>
                              {exp.description && <p className="text-sm mt-1">{exp.description}</p>}
                            </div>
                          )
                      )}
                    </div>
                  )}

                  {/* Skills */}
                  {data.skills.length > 0 && (
                    <div className="mt-6">
                      <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                        {language === "ar" ? "المهارات" : "Skills"}
                      </h2>
                      <div className="flex flex-wrap gap-2">
                        {data.skills.map((skill) => (
                          <span key={skill} className="px-3 py-1 bg-muted rounded-full text-sm">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Languages */}
                  {data.languages.some((l) => l.language) && (
                    <div className="mt-6">
                      <h2 className={`text-lg font-semibold mb-3 ${getAccentColor().split(" ")[0]}`}>
                        {language === "ar" ? "اللغات" : "Languages"}
                      </h2>
                      <div className="flex flex-wrap gap-4">
                        {data.languages.map(
                          (lang, index) =>
                            lang.language && (
                              <span key={index} className="text-sm">
                                <strong>{lang.language}</strong>
                                {lang.level && ` - ${lang.level}`}
                              </span>
                            )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </AnimatedSection>
          </TabsContent>

          <TabsContent value="templates">
            <AnimatedSection animation="fade-up">
              <div className="grid md:grid-cols-3 gap-6">
                {templates.map((template) => (
                  <Card
                    key={template.id}
                    className={`cursor-pointer transition-all hover:scale-105 ${
                      selectedTemplate === template.id ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => setSelectedTemplate(template.id)}
                  >
                    <CardContent className="p-6 text-center">
                      <div
                        className={`w-full h-40 rounded-lg mb-4 ${
                          template.id === "modern"
                            ? "bg-gradient-to-br from-violet-100 to-violet-50"
                            : template.id === "minimal"
                            ? "bg-slate-100"
                            : "bg-gradient-to-br from-primary/10 to-primary/5"
                        }`}
                      >
                        <div className="p-4">
                          <div className="h-4 w-1/2 mx-auto bg-current opacity-20 rounded mb-2" />
                          <div className="h-2 w-3/4 mx-auto bg-current opacity-10 rounded mb-4" />
                          <div className="space-y-1">
                            <div className="h-2 w-full bg-current opacity-5 rounded" />
                            <div className="h-2 w-5/6 bg-current opacity-5 rounded" />
                            <div className="h-2 w-4/6 bg-current opacity-5 rounded" />
                          </div>
                        </div>
                      </div>
                      <h3 className="font-semibold">{template.name[language]}</h3>
                      {selectedTemplate === template.id && (
                        <Badge className="mt-2">{language === "ar" ? "محدد" : "Selected"}</Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </AnimatedSection>
          </TabsContent>

          {/* Saved Resumes Tab */}
          <TabsContent value="saved">
            <AnimatedSection animation="fade-up">
              {!user ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <FolderOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      {language === 'ar' ? 'يرجى تسجيل الدخول لحفظ واسترجاع السير الذاتية' : 'Please login to save and retrieve resumes'}
                    </p>
                    <Button className="mt-4" onClick={() => navigate('/auth')}>
                      {language === 'ar' ? 'تسجيل الدخول' : 'Login'}
                    </Button>
                  </CardContent>
                </Card>
              ) : isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : savedResumes.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <FolderOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">{l.noSavedResumes}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedResumes.map((resume) => (
                    <Card 
                      key={resume.id} 
                      className={`transition-all hover:shadow-lg ${currentResumeId === resume.id ? 'ring-2 ring-primary' : ''}`}
                    >
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FileText className="w-5 h-5 text-primary" />
                          {resume.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="text-sm text-muted-foreground">
                          <span>{l.lastUpdated}: </span>
                          {new Date(resume.updated_at).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')}
                        </div>
                        <Badge variant="outline">{templates.find(t => t.id === resume.template)?.name[language] || resume.template}</Badge>
                        <div className="flex gap-2 pt-2">
                          <Button size="sm" variant="secondary" onClick={() => loadResume(resume)} className="flex-1">
                            <FolderOpen className="w-4 h-4 mr-1" />
                            {l.load}
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => deleteResume(resume.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </AnimatedSection>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
