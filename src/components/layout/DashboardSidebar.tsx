import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  GraduationCap, Building2, Shield, Home, Briefcase, BookOpen,
  Users, BarChart3, Settings, Bell, MessageSquare, Award,
  FileText, Calendar, Star, ChevronLeft, ChevronRight,
  Target, Sparkles, Menu, X, UserCheck, ClipboardList,
  TrendingUp, LogOut, UserCog, Video, Clock, DollarSign
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

type UserRole = 'student' | 'organization' | 'admin' | 'consultant';

interface SidebarItem {
  title: { ar: string; en: string };
  icon: React.ElementType;
  href: string;
  badge?: number;
}

interface DashboardSidebarProps {
  role: UserRole;
}

const studentMenuItems: SidebarItem[] = [
  { title: { ar: 'الرئيسية', en: 'Dashboard' }, icon: Home, href: '/student/dashboard' },
  { title: { ar: 'الفرص المتاحة', en: 'Opportunities' }, icon: Briefcase, href: '/opportunities' },
  { title: { ar: 'طلباتي', en: 'My Applications' }, icon: ClipboardList, href: '/student/applications' },
  { title: { ar: 'دوراتي', en: 'My Courses' }, icon: BookOpen, href: '/my-courses' },
  { title: { ar: 'التوصيات الذكية', en: 'AI Recommendations' }, icon: Sparkles, href: '/student/recommendations' },
  { title: { ar: 'الرسائل', en: 'Messages' }, icon: MessageSquare, href: '/chat' },
  { title: { ar: 'نقاطي', en: 'My Points' }, icon: Star, href: '/points' },
  { title: { ar: 'الشهادات', en: 'Certificates' }, icon: Award, href: '/certificate' },
  { title: { ar: 'الملف الشخصي', en: 'Profile' }, icon: UserCheck, href: '/profile' },
  { title: { ar: 'الإشعارات', en: 'Notifications' }, icon: Bell, href: '/notifications' },
  { title: { ar: 'الإعدادات', en: 'Settings' }, icon: Settings, href: '/settings' },
];

const companyMenuItems: SidebarItem[] = [
  { title: { ar: 'الرئيسية', en: 'Dashboard' }, icon: Home, href: '/company/dashboard' },
  { title: { ar: 'فرص التربص', en: 'Internships' }, icon: Briefcase, href: '/company/opportunities' },
  { title: { ar: 'الطلبات الواردة', en: 'Applications' }, icon: ClipboardList, href: '/company/applications' },
  { title: { ar: 'المتدربون', en: 'Trainees' }, icon: Users, href: '/company/trainees' },
  { title: { ar: 'الرسائل', en: 'Messages' }, icon: MessageSquare, href: '/chat' },
  { title: { ar: 'الإحصائيات', en: 'Statistics' }, icon: BarChart3, href: '/company/stats' },
  { title: { ar: 'الإشعارات', en: 'Notifications' }, icon: Bell, href: '/notifications' },
  { title: { ar: 'الملف الشخصي', en: 'Profile' }, icon: Building2, href: '/profile' },
  { title: { ar: 'الإعدادات', en: 'Settings' }, icon: Settings, href: '/settings' },
];

const adminMenuItems: SidebarItem[] = [
  { title: { ar: 'الرئيسية', en: 'Dashboard' }, icon: Home, href: '/admin/dashboard' },
  { title: { ar: 'المتدربون', en: 'Trainees' }, icon: GraduationCap, href: '/admin/dashboard' },
  { title: { ar: 'فرص التربص', en: 'Opportunities' }, icon: Briefcase, href: '/admin/dashboard' },
  { title: { ar: 'التسجيلات والمدفوعات', en: 'Enrollments' }, icon: ClipboardList, href: '/admin/dashboard' },
  { title: { ar: 'المستشارين', en: 'Consultants' }, icon: UserCog, href: '/admin/dashboard' },
  { title: { ar: 'الاستشارات', en: 'Consultations' }, icon: MessageSquare, href: '/admin/dashboard' },
  { title: { ar: 'المستخدمون', en: 'Users' }, icon: Users, href: '/admin/dashboard' },
  { title: { ar: 'الإحصائيات', en: 'Statistics' }, icon: TrendingUp, href: '/admin/dashboard' },
  { title: { ar: 'التقارير', en: 'Reports' }, icon: FileText, href: '/admin/dashboard' },
  { title: { ar: 'الإعدادات', en: 'Settings' }, icon: Settings, href: '/settings' },
];

const consultantMenuItems: SidebarItem[] = [
  { title: { ar: 'الرئيسية', en: 'Dashboard' }, icon: Home, href: '/consultant/dashboard' },
  { title: { ar: 'الجلسات', en: 'Sessions' }, icon: Calendar, href: '/consultant/dashboard' },
  { title: { ar: 'التوفر', en: 'Availability' }, icon: Clock, href: '/consultant/dashboard' },
  { title: { ar: 'الأرباح', en: 'Earnings' }, icon: DollarSign, href: '/consultant/dashboard' },
  { title: { ar: 'الرسائل', en: 'Messages' }, icon: MessageSquare, href: '/chat' },
  { title: { ar: 'الإشعارات', en: 'Notifications' }, icon: Bell, href: '/notifications' },
  { title: { ar: 'الملف الشخصي', en: 'Profile' }, icon: UserCog, href: '/consultant/dashboard' },
  { title: { ar: 'الإعدادات', en: 'Settings' }, icon: Settings, href: '/settings' },
];

export default function DashboardSidebar({ role }: DashboardSidebarProps) {
  const { language } = useLanguage();
  const { signOut } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = role === 'student' 
    ? studentMenuItems 
    : role === 'organization' 
      ? companyMenuItems 
      : role === 'consultant'
        ? consultantMenuItems
        : adminMenuItems;

  const roleLabels = {
    student: { ar: 'لوحة الطالب', en: 'Student Dashboard', icon: GraduationCap, color: 'from-blue-500 to-cyan-500' },
    organization: { ar: 'لوحة المؤسسة', en: 'Company Dashboard', icon: Building2, color: 'from-emerald-500 to-teal-500' },
    admin: { ar: 'لوحة المسؤول', en: 'Admin Dashboard', icon: Shield, color: 'from-violet-500 to-purple-600' },
    consultant: { ar: 'لوحة المستشار', en: 'Consultant Dashboard', icon: UserCog, color: 'from-amber-500 to-orange-500' },
  };

  const currentRole = roleLabels[role];
  const RoleIcon = currentRole.icon;

  const isActiveRoute = (href: string) => {
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo / Role Header */}
      <div className={cn(
        "flex items-center gap-3 p-4 border-b border-border",
        collapsed && "justify-center"
      )}>
        <div className={cn(
          "flex items-center justify-center rounded-xl bg-gradient-to-br shadow-lg",
          currentRole.color,
          collapsed ? "w-10 h-10" : "w-12 h-12"
        )}>
          <RoleIcon className={cn("text-white", collapsed ? "w-5 h-5" : "w-6 h-6")} />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-foreground truncate">
              {language === 'ar' ? currentRole.ar : currentRole.en}
            </h2>
            <p className="text-xs text-muted-foreground">{language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'}</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                "hover:bg-muted/80 group",
                isActiveRoute(item.href) 
                  ? "bg-primary/10 text-primary font-medium border border-primary/20" 
                  : "text-muted-foreground hover:text-foreground",
                collapsed && "justify-center px-2"
              )}
            >
              <item.icon className={cn(
                "shrink-0 transition-colors",
                collapsed ? "w-5 h-5" : "w-5 h-5",
                isActiveRoute(item.href) ? "text-primary" : "group-hover:text-foreground"
              )} />
              {!collapsed && (
                <span className="truncate">
                  {language === 'ar' ? item.title.ar : item.title.en}
                </span>
              )}
              {!collapsed && item.badge && item.badge > 0 && (
                <span className="mr-auto bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </ScrollArea>

      {/* Footer Actions */}
      <div className="p-3 border-t border-border space-y-2">
        <Button
          variant="ghost"
          onClick={() => setCollapsed(!collapsed)}
          className={cn("w-full justify-start gap-3", collapsed && "justify-center px-2")}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span>{language === 'ar' ? 'طي القائمة' : 'Collapse'}</span>
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          onClick={() => signOut()}
          className={cn(
            "w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span>{language === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <Button
        variant="outline"
        size="icon"
        className="fixed top-4 right-4 z-50 lg:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </Button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 right-0 z-50 w-72 bg-card border-l border-border transition-transform duration-300 lg:hidden",
        mobileOpen ? "translate-x-0" : "translate-x-full"
      )}>
        <SidebarContent />
      </aside>

      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex flex-col h-screen sticky top-0 bg-card border-l border-border transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}>
        <SidebarContent />
      </aside>
    </>
  );
}
