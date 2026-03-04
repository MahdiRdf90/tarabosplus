import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

type AllowedRole = 'student' | 'organization' | 'admin';

interface RoleBasedRouteProps {
  children: React.ReactNode;
  allowedRoles: AllowedRole[];
  redirectTo?: string;
}

export default function RoleBasedRoute({ 
  children, 
  allowedRoles, 
  redirectTo = '/auth' 
}: RoleBasedRouteProps) {
  const { user, profile, loading: authLoading } = useAuth();
  const location = useLocation();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checkingRole, setCheckingRole] = useState(false);

  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user || !allowedRoles.includes('admin')) {
        setIsAdmin(false);
        return;
      }

      setCheckingRole(true);
      try {
        const { data } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle();

        setIsAdmin(!!data);
      } catch (error) {
        console.error('Error checking admin role:', error);
        setIsAdmin(false);
      } finally {
        setCheckingRole(false);
      }
    };

    if (user && allowedRoles.includes('admin')) {
      checkAdminRole();
    } else {
      setIsAdmin(false);
    }
  }, [user, allowedRoles]);

  // Show loading while auth is being checked
  if (authLoading || (allowedRoles.includes('admin') && isAdmin === null) || checkingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect to auth if not logged in
  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check if user has required role
  const userRole = profile?.role as AllowedRole | undefined;

  // Admin check from user_roles table
  if (allowedRoles.includes('admin') && isAdmin) {
    return <>{children}</>;
  }

  // Check profile role for student/organization
  if (userRole && allowedRoles.includes(userRole)) {
    return <>{children}</>;
  }

  // Redirect to appropriate dashboard based on role
  const getRoleDashboard = (role: string | undefined) => {
    switch (role) {
      case 'student':
        return '/student/dashboard';
      case 'organization':
        return '/company/dashboard';
      default:
        return '/dashboard';
    }
  };

  // If admin access denied, check if they have another role
  if (allowedRoles.includes('admin') && !isAdmin && userRole) {
    return <Navigate to={getRoleDashboard(userRole)} replace />;
  }

  return <Navigate to={getRoleDashboard(userRole)} replace />;
}
