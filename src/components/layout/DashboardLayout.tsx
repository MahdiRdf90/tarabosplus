import { ReactNode } from "react";
import DashboardSidebar from "./DashboardSidebar";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

type UserRole = 'student' | 'organization' | 'admin' | 'consultant';

interface DashboardLayoutProps {
  children: ReactNode;
  role: UserRole;
}

export default function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const { language } = useLanguage();
  
  return (
    <div className={cn(
      "flex min-h-screen bg-background",
      language === 'ar' ? "flex-row-reverse" : "flex-row"
    )}>
      <DashboardSidebar role={role} />
      <main className="flex-1 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
