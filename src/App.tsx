import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SoundProvider } from "@/contexts/SoundContext";
import { lazy, Suspense, useEffect } from "react";
import MainLayout from "@/components/layout/MainLayout";
import RoleBasedRoute from "@/components/auth/RoleBasedRoute";
import { toast } from "sonner";

// Helper: retry dynamic import with page reload on chunk failure
function lazyWithRetry(importFn: () => Promise<any>) {
  return lazy(() =>
    importFn().catch((error) => {
      console.warn("Dynamic import failed, reloading page:", error);
      // Only reload once to avoid infinite loops
      const hasReloaded = sessionStorage.getItem("chunk_reload");
      if (!hasReloaded) {
        sessionStorage.setItem("chunk_reload", "true");
        window.location.reload();
      } else {
        sessionStorage.removeItem("chunk_reload");
      }
      return importFn(); // final attempt
    })
  );
}

// Clear reload flag on successful load
if (sessionStorage.getItem("chunk_reload")) {
  sessionStorage.removeItem("chunk_reload");
}

// Lazy load pages for better performance
const Index = lazyWithRetry(() => import("./pages/Index"));
const NotFound = lazyWithRetry(() => import("./pages/NotFound"));
const Opportunities = lazyWithRetry(() => import("@/pages/Opportunities"));
const Profile = lazyWithRetry(() => import("@/pages/Profile"));
const Attendance = lazyWithRetry(() => import("@/pages/Attendance"));
const Guidance = lazyWithRetry(() => import("@/pages/Guidance"));
const Courses = lazyWithRetry(() => import("@/pages/Courses"));
const Chat = lazyWithRetry(() => import("@/pages/Chat"));
const Notifications = lazyWithRetry(() => import("@/pages/Notifications"));
const Ads = lazyWithRetry(() => import("@/pages/Ads"));
const Reviews = lazyWithRetry(() => import("@/pages/Reviews"));
const Certificate = lazyWithRetry(() => import("@/pages/Certificate"));
const Points = lazyWithRetry(() => import("@/pages/Points"));
const Apply = lazyWithRetry(() => import("@/pages/Apply"));
const Referrals = lazyWithRetry(() => import("@/pages/Referrals"));
const Auth = lazyWithRetry(() => import("@/pages/Auth"));
const Dashboard = lazyWithRetry(() => import("@/pages/Dashboard"));
const OpportunityDetail = lazyWithRetry(() => import("@/pages/OpportunityDetail"));
const Settings = lazyWithRetry(() => import("@/pages/Settings"));
const ResumeBuilder = lazyWithRetry(() => import("@/pages/ResumeBuilder"));
const PublicResume = lazyWithRetry(() => import("@/pages/PublicResume"));
const MyCourses = lazyWithRetry(() => import("@/pages/MyCourses"));
const AdminDashboard = lazyWithRetry(() => import("@/pages/AdminDashboard"));
const About = lazyWithRetry(() => import("@/pages/About"));
const PublicProfile = lazyWithRetry(() => import("@/pages/PublicProfile"));
const Consultations = lazyWithRetry(() => import("@/pages/Consultations"));
const ConsultantDashboard = lazyWithRetry(() => import("@/pages/ConsultantDashboard"));
const Privacy = lazyWithRetry(() => import("@/pages/Privacy"));
const Terms = lazyWithRetry(() => import("@/pages/Terms"));
const Cookies = lazyWithRetry(() => import("@/pages/Cookies"));

// New Role-based Dashboard Pages
const StudentDashboardPage = lazyWithRetry(() => import("@/pages/student/StudentDashboardPage"));
const CompanyDashboardPage = lazyWithRetry(() => import("@/pages/company/CompanyDashboardPage"));
const ApplicationsManagementPage = lazyWithRetry(() => import("@/pages/company/ApplicationsManagementPage"));
const StudentDetailsPage = lazyWithRetry(() => import("@/pages/company/StudentDetailsPage"));
const AdminDashboardPage = lazyWithRetry(() => import("@/pages/admin/AdminDashboardPage"));
const ConsultantDashboardPage = lazyWithRetry(() => import("@/pages/consultant/ConsultantDashboardPage"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});

// Loading fallback component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>
);

// Global error handler to prevent crashes
const AppWithErrorHandler = () => {
  useEffect(() => {
    const handleRejection = (event: PromiseRejectionEvent) => {
      console.error("Unhandled rejection:", event.reason);
      toast.error("حدث خطأ غير متوقع");
      event.preventDefault();
    };

    window.addEventListener("unhandledrejection", handleRejection);
    return () => window.removeEventListener("unhandledrejection", handleRejection);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <SoundProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <AuthProvider>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      {/* Public Routes with MainLayout */}
                      <Route path="/" element={<MainLayout><Index /></MainLayout>} />
                      {/* Auth pages - NO MainLayout for faster loading */}
                      <Route path="/auth" element={<Auth />} />
                      <Route path="/login" element={<Auth />} />
                      <Route path="/opportunities" element={<MainLayout><Opportunities /></MainLayout>} />
                      <Route path="/opportunity/:id" element={<MainLayout><OpportunityDetail /></MainLayout>} />
                      <Route path="/courses" element={<MainLayout><Courses /></MainLayout>} />
                      <Route path="/guidance" element={<MainLayout><Guidance /></MainLayout>} />
                      <Route path="/about" element={<MainLayout><About /></MainLayout>} />
                      <Route path="/consultations" element={<MainLayout><Consultations /></MainLayout>} />
                      <Route path="/privacy" element={<MainLayout><Privacy /></MainLayout>} />
                      <Route path="/terms" element={<MainLayout><Terms /></MainLayout>} />
                      <Route path="/cookies" element={<MainLayout><Cookies /></MainLayout>} />
                      <Route path="/resume/:shareId" element={<MainLayout><PublicResume /></MainLayout>} />
                      <Route path="/profile/:shareId" element={<MainLayout><PublicProfile /></MainLayout>} />

                      {/* Consultant Dashboard Routes */}
                      <Route path="/consultant/dashboard" element={<ConsultantDashboardPage />} />
                      <Route path="/consultant/*" element={<ConsultantDashboardPage />} />
                      {/* Legacy route for backwards compatibility */}
                      <Route path="/consultant-dashboard" element={<ConsultantDashboardPage />} />

                      {/* Student Dashboard Routes - No MainLayout (has sidebar) */}
                      <Route path="/student/dashboard" element={
                        <RoleBasedRoute allowedRoles={['student']}>
                          <StudentDashboardPage />
                        </RoleBasedRoute>
                      } />
                      <Route path="/student/*" element={
                        <RoleBasedRoute allowedRoles={['student']}>
                          <StudentDashboardPage />
                        </RoleBasedRoute>
                      } />

                      {/* Company Dashboard Routes - No MainLayout (has sidebar) */}
                      <Route path="/company/dashboard" element={
                        <RoleBasedRoute allowedRoles={['organization']}>
                          <CompanyDashboardPage />
                        </RoleBasedRoute>
                      } />
                      <Route path="/company/applications" element={
                        <RoleBasedRoute allowedRoles={['organization']}>
                          <ApplicationsManagementPage />
                        </RoleBasedRoute>
                      } />
                      <Route path="/company/student/:studentId" element={
                        <RoleBasedRoute allowedRoles={['organization']}>
                          <StudentDetailsPage />
                        </RoleBasedRoute>
                      } />
                      <Route path="/company/*" element={
                        <RoleBasedRoute allowedRoles={['organization']}>
                          <CompanyDashboardPage />
                        </RoleBasedRoute>
                      } />

                      {/* Admin Dashboard Routes - No MainLayout (has sidebar) */}
                      <Route path="/admin/dashboard" element={
                        <RoleBasedRoute allowedRoles={['admin']}>
                          <AdminDashboardPage />
                        </RoleBasedRoute>
                      } />
                      <Route path="/admin/*" element={
                        <RoleBasedRoute allowedRoles={['admin']}>
                          <AdminDashboardPage />
                        </RoleBasedRoute>
                      } />

                      {/* Legacy admin route redirect */}
                      <Route path="/admin" element={
                        <RoleBasedRoute allowedRoles={['admin']}>
                          <AdminDashboardPage />
                        </RoleBasedRoute>
                      } />

                      {/* Protected Routes with MainLayout */}
                      <Route path="/dashboard" element={<MainLayout><Dashboard /></MainLayout>} />
                      <Route path="/profile" element={<MainLayout><Profile /></MainLayout>} />
                      <Route path="/attendance" element={<MainLayout><Attendance /></MainLayout>} />
                      <Route path="/chat" element={<MainLayout><Chat /></MainLayout>} />
                      <Route path="/notifications" element={<MainLayout><Notifications /></MainLayout>} />
                      <Route path="/ads" element={<MainLayout><Ads /></MainLayout>} />
                      <Route path="/reviews" element={<MainLayout><Reviews /></MainLayout>} />
                      <Route path="/certificate" element={<MainLayout><Certificate /></MainLayout>} />
                      <Route path="/points" element={<MainLayout><Points /></MainLayout>} />
                      <Route path="/apply" element={<MainLayout><Apply /></MainLayout>} />
                      <Route path="/apply/:id" element={<MainLayout><Apply /></MainLayout>} />
                      <Route path="/referrals" element={<MainLayout><Referrals /></MainLayout>} />
                      <Route path="/settings" element={<MainLayout><Settings /></MainLayout>} />
                      <Route path="/resume-builder" element={<MainLayout><ResumeBuilder /></MainLayout>} />
                      <Route path="/my-courses" element={<MainLayout><MyCourses /></MainLayout>} />
                      
                      {/* 404 */}
                      <Route path="*" element={<MainLayout><NotFound /></MainLayout>} />
                    </Routes>
                  </Suspense>
                </AuthProvider>
              </BrowserRouter>
            </TooltipProvider>
          </SoundProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

const App = () => <AppWithErrorHandler />;

export default App;
