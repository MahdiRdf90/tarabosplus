import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, BellOff, CheckCheck, Info, CheckCircle2, 
  AlertTriangle, XCircle, ExternalLink, Loader2 
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useRealtimeNotifications, Notification } from "@/hooks/useRealtimeNotifications";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import AnimatedSection from "@/components/shared/AnimatedSection";
import { formatDistanceToNow } from "date-fns";
import { ar, enUS } from "date-fns/locale";

const getNotificationIcon = (type: Notification['type']) => {
  switch (type) {
    case 'success':
      return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    case 'warning':
      return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    case 'error':
      return <XCircle className="w-5 h-5 text-destructive" />;
    default:
      return <Info className="w-5 h-5 text-blue-500" />;
  }
};

const getNotificationBadgeVariant = (type: Notification['type']) => {
  switch (type) {
    case 'success':
      return 'default';
    case 'warning':
      return 'secondary';
    case 'error':
      return 'destructive';
    default:
      return 'outline';
  }
};

export default function Notifications() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { 
    notifications, 
    unreadCount, 
    loading, 
    markAsRead, 
    markAllAsRead 
  } = useRealtimeNotifications();

  useEffect(() => { 
    document.title = language === 'ar' ? "الإشعارات الذكية" : "Smart Notifications"; 
  }, [language]);

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), {
        addSuffix: true,
        locale: language === 'ar' ? ar : enUS
      });
    } catch {
      return dateString;
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
    }
  };

  if (!user) {
    return (
      <section className="container mx-auto pt-10 px-4">
        <Card className="p-8 text-center">
          <Bell className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">
            {language === 'ar' ? 'يجب تسجيل الدخول' : 'Login Required'}
          </h2>
          <p className="text-muted-foreground mb-4">
            {language === 'ar' 
              ? 'يرجى تسجيل الدخول لعرض إشعاراتك' 
              : 'Please login to view your notifications'}
          </p>
          <Button onClick={() => navigate('/auth')}>
            {language === 'ar' ? 'تسجيل الدخول' : 'Login'}
          </Button>
        </Card>
      </section>
    );
  }

  return (
    <section className="container mx-auto pt-6 px-4 pb-8">
      {/* Header */}
      <AnimatedSection animation="fade-up" className="mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bell className="text-primary" />
              {language === 'ar' ? 'الإشعارات الذكية' : 'Smart Notifications'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'ar' 
                ? 'تنبيهات الفرص والطلبات والرسائل'
                : 'Alerts for opportunities, applications, and messages'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Badge variant="default" className="bg-primary">
                {unreadCount} {language === 'ar' ? 'جديد' : 'new'}
              </Badge>
            )}
            {notifications.length > 0 && unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={markAllAsRead}>
                <CheckCheck className="w-4 h-4 mx-1" />
                {language === 'ar' ? 'تحديد الكل كمقروء' : 'Mark all read'}
              </Button>
            )}
          </div>
        </div>
      </AnimatedSection>

      {/* Realtime indicator */}
      <AnimatedSection animation="fade-up" delay={0.1} className="mb-6">
        <Card className="border-green-500/30 bg-green-500/5">
          <CardContent className="py-3 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-sm text-green-700 dark:text-green-400">
              {language === 'ar' 
                ? 'الإشعارات الفورية مفعّلة - ستصلك التحديثات تلقائياً'
                : 'Real-time notifications enabled - updates arrive automatically'}
            </span>
          </CardContent>
        </Card>
      </AnimatedSection>

      {/* Notifications List */}
      <AnimatedSection animation="fade-up" delay={0.2}>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : notifications.length === 0 ? (
          <Card className="p-8 text-center">
            <BellOff className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold mb-2">
              {language === 'ar' ? 'لا توجد إشعارات' : 'No Notifications'}
            </h2>
            <p className="text-muted-foreground">
              {language === 'ar' 
                ? 'ستظهر هنا الإشعارات الجديدة عند وصولها'
                : 'New notifications will appear here when they arrive'}
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification, index) => (
              <AnimatedSection key={notification.id} animation="scale" delay={0.05 * index}>
                <Card 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    !notification.is_read 
                      ? 'border-primary/50 bg-primary/5' 
                      : 'opacity-80'
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-start gap-3">
                      {/* Icon */}
                      <div className="flex-shrink-0 mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className={`font-semibold ${!notification.is_read ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {notification.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {notification.message}
                            </p>
                          </div>
                          <Badge variant={getNotificationBadgeVariant(notification.type)} className="flex-shrink-0">
                            {notification.type === 'success' && (language === 'ar' ? 'نجاح' : 'Success')}
                            {notification.type === 'error' && (language === 'ar' ? 'خطأ' : 'Error')}
                            {notification.type === 'warning' && (language === 'ar' ? 'تحذير' : 'Warning')}
                            {notification.type === 'info' && (language === 'ar' ? 'معلومة' : 'Info')}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-muted-foreground">
                            {formatTime(notification.created_at)}
                          </span>
                          {notification.link && (
                            <Button variant="ghost" size="sm" className="h-6 px-2">
                              <ExternalLink className="w-3 h-3 mx-1" />
                              {language === 'ar' ? 'عرض' : 'View'}
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Unread indicator */}
                      {!notification.is_read && (
                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}
          </div>
        )}
      </AnimatedSection>
    </section>
  );
}
