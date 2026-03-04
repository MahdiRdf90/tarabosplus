import { Card, CardContent } from "@/components/ui/card";
import { Users, BookOpen, Building2, TrendingUp, GraduationCap, Clock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface DashboardStats {
  totalUsers: number;
  totalStudents: number;
  totalOrganizations: number;
  totalEnrollments: number;
  totalRevenue: number;
  activeOpportunities: number;
  pendingBookings: number;
  completedBookings: number;
}

interface AdminStatsCardsProps {
  stats: DashboardStats;
}

export default function AdminStatsCards({ stats }: AdminStatsCardsProps) {
  const { language } = useLanguage();

  const statsConfig = [
    {
      value: stats.totalUsers,
      label: language === 'ar' ? 'إجمالي المستخدمين' : 'Total Users',
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      borderColor: 'border-primary/20'
    },
    {
      value: stats.totalStudents,
      label: language === 'ar' ? 'الطلاب' : 'Students',
      icon: GraduationCap,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20'
    },
    {
      value: stats.activeOpportunities,
      label: language === 'ar' ? 'الفرص النشطة' : 'Active Opportunities',
      icon: Building2,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20'
    },
    {
      value: stats.totalEnrollments,
      label: language === 'ar' ? 'التسجيلات' : 'Enrollments',
      icon: BookOpen,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20'
    },
    {
      value: stats.pendingBookings,
      label: language === 'ar' ? 'طلبات معلقة' : 'Pending Requests',
      icon: Clock,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/20'
    },
    {
      value: `${stats.totalRevenue.toLocaleString()} ${language === 'ar' ? 'دج' : 'DZD'}`,
      label: language === 'ar' ? 'الإيرادات' : 'Revenue',
      icon: TrendingUp,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/20'
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {statsConfig.map((stat, index) => (
        <Card key={index} className={`${stat.borderColor} hover:shadow-lg transition-shadow`}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className={`p-3 ${stat.bgColor} rounded-full`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
