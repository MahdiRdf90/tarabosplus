import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { FileText, Upload, Trash2, Download, Loader2, CheckCircle2, ExternalLink } from "lucide-react";

interface CVUploaderProps {
  userId: string;
  profileId: string;
  currentCvUrl: string | null;
  onUploadSuccess: (url: string) => void;
}

export default function CVUploader({ userId, profileId, currentCvUrl, onUploadSuccess }: CVUploaderProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewUrl, setViewUrl] = useState<string | null>(null);

  const labels = {
    ar: {
      title: "السيرة الذاتية (CV)",
      description: "ارفع سيرتك الذاتية بصيغة PDF (الحد الأقصى 5 ميجابايت)",
      upload: "رفع ملف CV",
      uploading: "جاري الرفع...",
      delete: "حذف",
      download: "تحميل",
      view: "عرض",
      currentFile: "الملف الحالي",
      noFile: "لم يتم رفع أي ملف بعد",
      uploadSuccess: "تم رفع السيرة الذاتية بنجاح",
      uploadError: "حدث خطأ أثناء الرفع",
      deleteSuccess: "تم حذف السيرة الذاتية",
      deleteError: "حدث خطأ أثناء الحذف",
      invalidFormat: "يرجى اختيار ملف PDF فقط",
      fileTooLarge: "حجم الملف كبير جداً (الحد الأقصى 5 ميجابايت)",
    },
    en: {
      title: "Resume (CV)",
      description: "Upload your resume in PDF format (max 5MB)",
      upload: "Upload CV",
      uploading: "Uploading...",
      delete: "Delete",
      download: "Download",
      view: "View",
      currentFile: "Current file",
      noFile: "No file uploaded yet",
      uploadSuccess: "Resume uploaded successfully",
      uploadError: "Error uploading file",
      deleteSuccess: "Resume deleted",
      deleteError: "Error deleting file",
      invalidFormat: "Please select a PDF file only",
      fileTooLarge: "File too large (max 5MB)",
    },
  };

  const l = labels[language];

  // Extract file path from cv_url (stored as path, not full URL)
  const getFilePathFromUrl = (url: string | null): string | null => {
    if (!url) return null;
    // If it's a full URL, extract the path
    if (url.startsWith('http')) {
      const urlParts = url.split('/');
      return `${urlParts[urlParts.length - 2]}/${urlParts[urlParts.length - 1]}`;
    }
    // Otherwise it's already a path
    return url;
  };

  // Get a signed URL for viewing/downloading the CV
  const getSignedUrl = async (filePath: string): Promise<string | null> => {
    try {
      const { data, error } = await supabase.storage
        .from("cvs")
        .createSignedUrl(filePath, 3600); // 1 hour expiry
      
      if (error) {
        console.error("Error getting signed URL:", error);
        return null;
      }
      return data.signedUrl;
    } catch (error) {
      console.error("Error getting signed URL:", error);
      return null;
    }
  };

  const handleView = async () => {
    if (!currentCvUrl) return;
    
    const filePath = getFilePathFromUrl(currentCvUrl);
    if (!filePath) return;

    const signedUrl = await getSignedUrl(filePath);
    if (signedUrl) {
      window.open(signedUrl, '_blank');
    } else {
      toast({ title: language === 'ar' ? 'خطأ في فتح الملف' : 'Error opening file', variant: "destructive" });
    }
  };

  const handleDownload = async () => {
    if (!currentCvUrl) return;
    
    const filePath = getFilePathFromUrl(currentCvUrl);
    if (!filePath) return;

    const signedUrl = await getSignedUrl(filePath);
    if (signedUrl) {
      const link = document.createElement('a');
      link.href = signedUrl;
      link.download = 'cv.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      toast({ title: language === 'ar' ? 'خطأ في تحميل الملف' : 'Error downloading file', variant: "destructive" });
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (file.type !== "application/pdf") {
      toast({ title: l.invalidFormat, variant: "destructive" });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: l.fileTooLarge, variant: "destructive" });
      return;
    }

    setIsUploading(true);

    try {
      // Delete old file if exists
      if (currentCvUrl) {
        const oldPath = getFilePathFromUrl(currentCvUrl);
        if (oldPath) {
          await supabase.storage.from("cvs").remove([oldPath]);
        }
      }

      // Upload new file - use user_id as folder for RLS policy
      const fileExt = file.name.split(".").pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("cvs")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) throw uploadError;

      // Store the file path (not public URL) in the profile
      // This is more secure as it requires authentication to access
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ cv_url: fileName })
        .eq("id", profileId);

      if (updateError) throw updateError;

      onUploadSuccess(fileName);
      toast({ title: l.uploadSuccess });
    } catch (error) {
      console.error("Upload error:", error);
      toast({ title: l.uploadError, variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = async () => {
    if (!currentCvUrl) return;

    setIsDeleting(true);

    try {
      // Extract file path
      const filePath = getFilePathFromUrl(currentCvUrl);

      if (filePath) {
        // Delete from storage
        const { error: deleteError } = await supabase.storage
          .from("cvs")
          .remove([filePath]);

        if (deleteError) throw deleteError;
      }

      // Update profile
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ cv_url: null })
        .eq("id", profileId);

      if (updateError) throw updateError;

      onUploadSuccess("");
      toast({ title: l.deleteSuccess });
    } catch (error) {
      console.error("Delete error:", error);
      toast({ title: l.deleteError, variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          {l.title}
        </CardTitle>
        <CardDescription>{l.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentCvUrl ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{l.currentFile}</p>
                  <Badge variant="secondary" className="mt-1">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    PDF
                  </Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleView}
                >
                  <ExternalLink className="w-4 h-4 mx-1" />
                  {l.view}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                >
                  <Download className="w-4 h-4 mx-1" />
                  {l.download}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4 mx-1" />
                      {l.delete}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 border-2 border-dashed rounded-lg text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>{l.noFile}</p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFileSelect}
          className="hidden"
        />

        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="w-full"
          variant={currentCvUrl ? "outline" : "default"}
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mx-1" />
              {l.uploading}
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mx-1" />
              {currentCvUrl ? (language === "ar" ? "تحديث الملف" : "Update File") : l.upload}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
