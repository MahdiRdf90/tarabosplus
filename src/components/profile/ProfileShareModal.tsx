import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { 
  Copy, Download, Share2, Globe, Lock, Loader2, 
  CheckCircle2, QrCode, ExternalLink 
} from "lucide-react";

interface ProfileShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ProfileShareModal({ open, onOpenChange }: ProfileShareModalProps) {
  const { language } = useLanguage();
  const { profile } = useAuth();
  const [isPublic, setIsPublic] = useState(false);
  const [shareId, setShareId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const baseUrl = window.location.origin;
  const shareUrl = shareId ? `${baseUrl}/profile/${shareId}` : '';

  useEffect(() => {
    if (open && profile) {
      fetchShareStatus();
    }
  }, [open, profile]);

  const fetchShareStatus = async () => {
    if (!profile?.id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('is_public, share_id')
        .eq('id', profile.id)
        .single();

      if (error) throw error;

      setIsPublic(data?.is_public || false);
      setShareId(data?.share_id || null);
    } catch (error) {
      console.error('Error fetching share status:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePublic = async () => {
    if (!profile?.id) return;
    
    setLoading(true);
    try {
      const newIsPublic = !isPublic;
      
      const { data, error } = await supabase
        .from('profiles')
        .update({ is_public: newIsPublic })
        .eq('id', profile.id)
        .select('share_id')
        .single();

      if (error) throw error;

      setIsPublic(newIsPublic);
      setShareId(data?.share_id || null);

      toast.success(
        newIsPublic
          ? (language === 'ar' ? 'تم تفعيل المشاركة العامة' : 'Public sharing enabled')
          : (language === 'ar' ? 'تم إيقاف المشاركة العامة' : 'Public sharing disabled')
      );
    } catch (error) {
      console.error('Error toggling public:', error);
      toast.error(language === 'ar' ? 'حدث خطأ' : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success(language === 'ar' ? 'تم نسخ الرابط' : 'Link copied');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error(language === 'ar' ? 'فشل نسخ الرابط' : 'Failed to copy link');
    }
  };

  const downloadQR = () => {
    const svg = document.getElementById('profile-qr-code');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      ctx?.scale(2, 2);
      ctx?.drawImage(img, 0, 0);
      
      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `${profile?.full_name || 'profile'}_qr.png`;
      downloadLink.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const shareProfile = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: profile?.full_name || (language === 'ar' ? 'ملفي الشخصي' : 'My Profile'),
          text: language === 'ar' 
            ? 'تفقد ملفي الشخصي على تربص بلس' 
            : 'Check out my profile on Taraboss Plus',
          url: shareUrl
        });
      } catch (error) {
        // User cancelled share
      }
    } else {
      copyLink();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            {language === 'ar' ? 'مشاركة الملف الشخصي' : 'Share Profile'}
          </DialogTitle>
          <DialogDescription>
            {language === 'ar' 
              ? 'شارك ملفك الشخصي مع الشركات والمؤسسات'
              : 'Share your profile with companies and organizations'}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Public Toggle */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                {isPublic ? (
                  <Globe className="w-5 h-5 text-green-500" />
                ) : (
                  <Lock className="w-5 h-5 text-muted-foreground" />
                )}
                <div>
                  <Label className="font-medium">
                    {language === 'ar' ? 'ملف شخصي عام' : 'Public Profile'}
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {isPublic
                      ? (language === 'ar' ? 'يمكن للجميع رؤية ملفك' : 'Anyone with the link can view')
                      : (language === 'ar' ? 'ملفك خاص' : 'Your profile is private')}
                  </p>
                </div>
              </div>
              <Switch
                checked={isPublic}
                onCheckedChange={togglePublic}
                disabled={loading}
              />
            </div>

            {isPublic && shareId && (
              <>
                {/* Share Link */}
                <div className="space-y-2">
                  <Label>{language === 'ar' ? 'رابط المشاركة' : 'Share Link'}</Label>
                  <div className="flex gap-2">
                    <Input
                      value={shareUrl}
                      readOnly
                      className="text-sm"
                      dir="ltr"
                    />
                    <Button variant="outline" size="icon" onClick={copyLink}>
                      {copied ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center gap-4 p-4 rounded-lg bg-white dark:bg-gray-900">
                  <QRCodeSVG
                    id="profile-qr-code"
                    value={shareUrl}
                    size={180}
                    level="H"
                    includeMargin
                    bgColor="transparent"
                    fgColor="currentColor"
                    className="text-foreground"
                  />
                  <p className="text-sm text-muted-foreground text-center">
                    {language === 'ar' 
                      ? 'امسح الرمز للوصول السريع'
                      : 'Scan for quick access'}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" onClick={downloadQR} className="flex-col h-auto py-3">
                    <Download className="w-4 h-4 mb-1" />
                    <span className="text-xs">
                      {language === 'ar' ? 'تحميل QR' : 'Download QR'}
                    </span>
                  </Button>
                  <Button variant="outline" onClick={shareProfile} className="flex-col h-auto py-3">
                    <Share2 className="w-4 h-4 mb-1" />
                    <span className="text-xs">
                      {language === 'ar' ? 'مشاركة' : 'Share'}
                    </span>
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.open(shareUrl, '_blank')}
                    className="flex-col h-auto py-3"
                  >
                    <ExternalLink className="w-4 h-4 mb-1" />
                    <span className="text-xs">
                      {language === 'ar' ? 'معاينة' : 'Preview'}
                    </span>
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
