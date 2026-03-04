import { Link, NavLink, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { SoundToggle } from "./SoundToggle";
import tarabossLogo from "@/assets/taraboss-logo.png";
import { 
  GraduationCap, 
  Bell, 
  Search, 
  User, 
  LogOut, 
  LayoutDashboard,
  Trophy,
  Menu,
  X,
  Settings,
  BookOpen,
  Building2,
  Shield,
  UserCog
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { useSound } from "@/contexts/SoundContext";
import { useRealtimeNotifications } from "@/hooks/useRealtimeNotifications";
import { supabase } from "@/integrations/supabase/client";

type EffectiveRole = 'student' | 'organization' | 'consultant' | 'admin' | null;

export default function Header() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, profile, signOut, loading } = useAuth();
  const { t, language } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { playClick, playNavigate } = useSound();
  const { unreadCount } = useRealtimeNotifications();
  const [effectiveRole, setEffectiveRole] = useState<EffectiveRole>(null);
  const [isConsultant, setIsConsultant] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Check user's effective role (admin from user_roles, consultant from consultants table)
  useEffect(() => {
    const checkUserRole = async () => {
      if (!user) {
        setEffectiveRole(null);
        setIsConsultant(false);
        setIsAdmin(false);
        return;
      }

      // Check if admin
      const { data: adminRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (adminRole) {
        setIsAdmin(true);
        setEffectiveRole('admin');
        return;
      }

      // Check if consultant
      const { data: consultant } = await supabase
        .from('consultants')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (consultant) {
        setIsConsultant(true);
        setEffectiveRole('consultant');
        return;
      }

      // Default to profile role
      setEffectiveRole(profile?.role as EffectiveRole || 'student');
    };

    checkUserRole();
  }, [user, profile]);

  const handleNavigate = (path: string) => {
    playNavigate();
    navigate(path);
  };

  // Navigation items based on role
  const getNavItems = () => {
    // Base items for all users - About Us is always visible
    const baseItems = [
      { to: "/", label: t('nav.home') },
    ];

    // About us item - visible to all
    const aboutItem = { to: "/about", label: language === 'ar' ? 'من نحن' : 'About Us' };

    // Only students can see these
    if (!user || effectiveRole === 'student') {
      return [
        ...baseItems,
        { to: "/opportunities", label: t('nav.opportunities') },
        { to: "/guidance", label: t('nav.guidance') },
        { to: "/courses", label: t('nav.courses') },
        { to: "/consultations", label: language === 'ar' ? 'الاستشارات' : 'Consultations' },
        aboutItem,
      ];
    }

    // Organization can see opportunities only + about
    if (effectiveRole === 'organization') {
      return [
        ...baseItems,
        { to: "/opportunities", label: t('nav.opportunities') },
        aboutItem,
      ];
    }

    // Consultant and Admin see home + about
    return [...baseItems, aboutItem];
  };

  const navItems = getNavItems();

  const handleSignOut = async () => {
    await signOut();
    setEffectiveRole(null);
    setIsConsultant(false);
    setIsAdmin(false);
    toast({
      title: language === 'ar' ? "تم تسجيل الخروج" : "Logged out",
      description: language === 'ar' ? "نراك قريباً!" : "See you soon!"
    });
    navigate('/');
  };

  const getInitials = (name: string | null) => {
    if (!name) return language === 'ar' ? 'م' : 'U';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2);
  };

  // Get dashboard path based on role
  const getDashboardPath = () => {
    switch (effectiveRole) {
      case 'admin': return '/admin/dashboard';
      case 'consultant': return '/consultant/dashboard';
      case 'organization': return '/company/dashboard';
      default: return '/student/dashboard';
    }
  };

  // Get role icon and label
  const getRoleDisplay = () => {
    switch (effectiveRole) {
      case 'admin':
        return { icon: Shield, label: language === 'ar' ? 'مسؤول' : 'Admin' };
      case 'consultant':
        return { icon: UserCog, label: language === 'ar' ? 'خبير مهني' : 'Consultant' };
      case 'organization':
        return { icon: Building2, label: language === 'ar' ? 'مؤسسة' : 'Company' };
      default:
        return { icon: GraduationCap, label: language === 'ar' ? 'طالب' : 'Student' };
    }
  };

  const roleDisplay = getRoleDisplay();
  const RoleIcon = roleDisplay.icon;

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-gradient-to-r from-primary/5 via-background to-accent/5 backdrop-blur supports-[backdrop-filter]:bg-background/90">
      <div className="container mx-auto flex h-18 items-center justify-between px-4">
        {/* Logo & Brand Name */}
        <Link 
          to="/" 
          aria-label={language === 'ar' ? 'العودة للصفحة الرئيسية' : 'Go to homepage'} 
          className={`flex items-center gap-3 ${language === 'ar' ? 'order-last' : 'order-first'}`}
        >
          <div className="w-11 h-11 md:w-13 md:h-13 rounded-full border-2 border-primary/30 p-0.5 bg-background shadow-md overflow-hidden flex-shrink-0">
            <img 
              src={tarabossLogo} 
              alt={language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'} 
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <span className="text-lg md:text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent hidden sm:block">
            {language === 'ar' ? 'تربص بلس' : 'Taraboss Plus'}
          </span>
        </Link>

        {/* Desktop Navigation - Role-based */}
        <nav className={`hidden md:flex items-center gap-5 ${language === 'ar' ? 'order-first' : ''}`}>
          {navItems.map(item => (
            <NavLink 
              key={item.to} 
              to={item.to} 
              end 
              className={({ isActive }) => 
                `relative story-link font-medium ${isActive ? "text-primary" : "text-foreground/80 hover:text-foreground"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Search - Only for students/visitors */}
          {(!user || effectiveRole === 'student') && (
            <Button variant="ghost" size="icon" onClick={() => navigate("/opportunities")} aria-label={language === 'ar' ? 'ابحث' : 'Search'}>
              <Search className="h-5 w-5" />
            </Button>
          )}
          
          {user && (
            <Button variant="ghost" size="icon" onClick={() => navigate("/notifications")} aria-label={language === 'ar' ? 'الإشعارات' : 'Notifications'} className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-destructive text-destructive-foreground text-xs font-bold rounded-full px-1">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>
          )}

          <ThemeToggle />
          <SoundToggle />
          <LanguageSwitcher />

          {/* User Menu or Login Button */}
          {loading ? (
            <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
          ) : user && profile ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10 border-2 border-primary/20">
                    <AvatarImage src={profile.avatar_url || undefined} />
                    <AvatarFallback className="bg-gradient-brand text-primary-foreground font-semibold">
                      {getInitials(profile.full_name)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-3 py-2">
                  <p className="font-semibold">{profile.full_name || (language === 'ar' ? 'مستخدم' : 'User')}</p>
                  <p className="text-xs text-muted-foreground">{profile.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      <RoleIcon className="w-3 h-3 mx-1" />
                      {roleDisplay.label}
                    </Badge>
                    {/* Points badge only for students */}
                    {effectiveRole === 'student' && (
                      <Badge variant="outline" className="text-xs">
                        <Trophy className="w-3 h-3 mx-1" />
                        {profile.points} {t('dashboard.stats.points')}
                      </Badge>
                    )}
                  </div>
                </div>
                <DropdownMenuSeparator />
                
                {/* Dashboard - All roles */}
                <DropdownMenuItem onClick={() => navigate(getDashboardPath())}>
                  <LayoutDashboard className="w-4 h-4 mx-2" />
                  {t('nav.dashboard')}
                </DropdownMenuItem>
                
                {/* Profile - Not for admin */}
                {effectiveRole !== 'admin' && (
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="w-4 h-4 mx-2" />
                    {t('nav.profile')}
                  </DropdownMenuItem>
                )}
                
                {/* Points - Only for students */}
                {effectiveRole === 'student' && (
                  <DropdownMenuItem onClick={() => navigate('/points')}>
                    <Trophy className="w-4 h-4 mx-2" />
                    {t('nav.points')}
                  </DropdownMenuItem>
                )}
                
                {/* My Courses - Only for students */}
                {effectiveRole === 'student' && (
                  <DropdownMenuItem onClick={() => navigate('/my-courses')}>
                    <BookOpen className="w-4 h-4 mx-2" />
                    {language === 'ar' ? 'دوراتي' : 'My Courses'}
                  </DropdownMenuItem>
                )}
                
                {/* Settings - All roles */}
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="w-4 h-4 mx-2" />
                  {t('nav.settings')}
                </DropdownMenuItem>
                
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                  <LogOut className="w-4 h-4 mx-2" />
                  {t('nav.logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button 
              variant="hero" 
              onClick={() => navigate("/auth")} 
              aria-label={t('nav.login')} 
              className="hidden sm:inline-flex"
            >
              <GraduationCap className="w-4 h-4 mx-2" /> 
              {t('nav.login')}
            </Button>
          )}

          {/* Mobile Menu Toggle */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu - Role-based */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <nav className="container mx-auto py-4 flex flex-col gap-2">
            {navItems.map(item => (
              <NavLink 
                key={item.to} 
                to={item.to} 
                end 
                className={({ isActive }) => 
                  `px-4 py-2 rounded-lg ${isActive ? "bg-primary/10 text-primary" : "hover:bg-muted"}`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            {!user && (
              <Button 
                variant="hero" 
                onClick={() => {
                  navigate("/auth");
                  setMobileMenuOpen(false);
                }}
                className="mt-2"
              >
                <GraduationCap className="w-4 h-4 mx-2" /> 
                {t('nav.login')}
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
