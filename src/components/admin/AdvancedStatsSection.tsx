import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ComposedChart
} from 'recharts';
import { TrendingUp, Users, BookOpen, Target, Activity } from "lucide-react";

interface Profile {
  role: string;
  created_at: string;
  city: string | null;
  education_level: string | null;
  points: number;
}

interface Booking {
  status: string | null;
  created_at: string | null;
  payment_status: string | null;
}

interface Opportunity {
  domain: string;
  type: string;
  is_active: boolean | null;
  city: string;
  price: number | null;
}

interface Enrollment {
  amount: number;
  payment_status: string;
  enrolled_at: string;
  course_title: string;
}

interface AdvancedStatsSectionProps {
  profiles: Profile[];
  bookings: Booking[];
  opportunities: Opportunity[];
  enrollments: Enrollment[];
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899', '#14b8a6'];

export default function AdvancedStatsSection({ 
  profiles, 
  bookings, 
  opportunities,
  enrollments 
}: AdvancedStatsSectionProps) {
  const { language } = useLanguage();

  // Revenue by month (last 6 months)
  const revenueData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    const month = date.toLocaleString(language === 'ar' ? 'ar' : 'en', { month: 'short' });
    const year = date.getFullYear();
    const monthStart = new Date(year, date.getMonth(), 1);
    const monthEnd = new Date(year, date.getMonth() + 1, 0);

    const revenue = enrollments
      .filter(e => {
        const enrolledAt = new Date(e.enrolled_at);
        return enrolledAt >= monthStart && enrolledAt <= monthEnd && e.payment_status === 'completed';
      })
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    const enrollmentCount = enrollments.filter(e => {
      const enrolledAt = new Date(e.enrolled_at);
      return enrolledAt >= monthStart && enrolledAt <= monthEnd;
    }).length;

    return { month, revenue, enrollments: enrollmentCount };
  });

  // Users by city
  const cityData = profiles.reduce((acc, profile) => {
    const city = profile.city || (language === 'ar' ? 'غير محدد' : 'Unknown');
    const existing = acc.find(d => d.city === city);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ city, count: 1 });
    }
    return acc;
  }, [] as { city: string; count: number }[])
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Education level distribution
  const educationLabels: Record<string, { ar: string; en: string }> = {
    high_school: { ar: 'ثانوي', en: 'High School' },
    bachelor: { ar: 'بكالوريوس', en: 'Bachelor' },
    master: { ar: 'ماجستير', en: 'Master' },
    phd: { ar: 'دكتوراه', en: 'PhD' },
    other: { ar: 'أخرى', en: 'Other' },
  };

  const educationData = profiles.reduce((acc, profile) => {
    const level = profile.education_level || 'other';
    const existing = acc.find(d => d.level === level);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ 
        level, 
        name: educationLabels[level]?.[language] || level,
        count: 1 
      });
    }
    return acc;
  }, [] as { level: string; name: string; count: number }[]);

  // Opportunities by city
  const opportunityCityData = opportunities.reduce((acc, opp) => {
    const city = opp.city;
    const existing = acc.find(d => d.city === city);
    if (existing) {
      existing.count++;
      existing.revenue += opp.price || 0;
    } else {
      acc.push({ city, count: 1, revenue: opp.price || 0 });
    }
    return acc;
  }, [] as { city: string; count: number; revenue: number }[])
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Booking conversion funnel
  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed').length;
  const completedBookings = bookings.filter(b => b.status === 'completed').length;
  const paidBookings = bookings.filter(b => b.payment_status === 'completed').length;

  const funnelData = [
    { 
      name: language === 'ar' ? 'إجمالي الطلبات' : 'Total Requests', 
      value: totalBookings, 
      fill: COLORS[0] 
    },
    { 
      name: language === 'ar' ? 'تم القبول' : 'Confirmed', 
      value: confirmedBookings, 
      fill: COLORS[1] 
    },
    { 
      name: language === 'ar' ? 'تم الدفع' : 'Paid', 
      value: paidBookings, 
      fill: COLORS[2] 
    },
    { 
      name: language === 'ar' ? 'مكتمل' : 'Completed', 
      value: completedBookings, 
      fill: COLORS[3] 
    },
  ];

  // Performance radar data
  const maxProfiles = Math.max(profiles.length, 1);
  const maxBookings = Math.max(bookings.length, 1);
  const maxOpps = Math.max(opportunities.length, 1);
  const maxEnrollments = Math.max(enrollments.length, 1);

  const radarData = [
    { 
      subject: language === 'ar' ? 'المستخدمون' : 'Users', 
      value: Math.round((profiles.length / maxProfiles) * 100),
      fullMark: 100 
    },
    { 
      subject: language === 'ar' ? 'الحجوزات' : 'Bookings', 
      value: Math.round((bookings.length / maxBookings) * 100),
      fullMark: 100 
    },
    { 
      subject: language === 'ar' ? 'الفرص' : 'Opportunities', 
      value: Math.round((opportunities.length / maxOpps) * 100),
      fullMark: 100 
    },
    { 
      subject: language === 'ar' ? 'التسجيلات' : 'Enrollments', 
      value: Math.round((enrollments.length / maxEnrollments) * 100),
      fullMark: 100 
    },
    { 
      subject: language === 'ar' ? 'الإيرادات' : 'Revenue', 
      value: Math.min(100, Math.round((enrollments.reduce((s, e) => s + e.amount, 0) / 10000) * 100)),
      fullMark: 100 
    },
  ];

  // Top courses by enrollment
  const courseData = enrollments.reduce((acc, enrollment) => {
    const existing = acc.find(d => d.title === enrollment.course_title);
    if (existing) {
      existing.count++;
      existing.revenue += enrollment.amount || 0;
    } else {
      acc.push({ 
        title: enrollment.course_title.substring(0, 20) + (enrollment.course_title.length > 20 ? '...' : ''),
        count: 1, 
        revenue: enrollment.amount || 0 
      });
    }
    return acc;
  }, [] as { title: string; count: number; revenue: number }[])
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <Activity className="w-5 h-5 text-primary" />
        <h2 className="text-xl font-semibold">
          {language === 'ar' ? 'الإحصائيات المتقدمة' : 'Advanced Statistics'}
        </h2>
      </div>

      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="revenue" className="flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            {language === 'ar' ? 'الإيرادات' : 'Revenue'}
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {language === 'ar' ? 'المستخدمون' : 'Users'}
          </TabsTrigger>
          <TabsTrigger value="courses" className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            {language === 'ar' ? 'الدورات' : 'Courses'}
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center gap-1">
            <Target className="w-4 h-4" />
            {language === 'ar' ? 'الأداء' : 'Performance'}
          </TabsTrigger>
        </TabsList>

        {/* Revenue Tab */}
        <TabsContent value="revenue" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Revenue Over Time */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'ar' ? 'الإيرادات الشهرية' : 'Monthly Revenue'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value: number) => [`${value.toLocaleString()} دج`, language === 'ar' ? 'الإيرادات' : 'Revenue']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#8b5cf6" 
                      fillOpacity={1}
                      fill="url(#colorRevenue)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Revenue vs Enrollments */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'ar' ? 'الإيرادات مقابل التسجيلات' : 'Revenue vs Enrollments'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <ComposedChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      yAxisId="left"
                      dataKey="enrollments" 
                      name={language === 'ar' ? 'التسجيلات' : 'Enrollments'}
                      fill="#3b82f6" 
                      radius={[4, 4, 0, 0]} 
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="revenue" 
                      name={language === 'ar' ? 'الإيرادات' : 'Revenue'}
                      stroke="#10b981" 
                      strokeWidth={2}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Users by City */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'ar' ? 'المستخدمون حسب المدينة' : 'Users by City'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={cityData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="city" type="category" width={80} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Education Level Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'ar' ? 'المستوى التعليمي' : 'Education Level'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={educationData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={40}
                      dataKey="count"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {educationData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Courses Tab */}
        <TabsContent value="courses" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Top Courses */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'ar' ? 'أكثر الدورات تسجيلاً' : 'Top Enrolled Courses'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={courseData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="title" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" name={language === 'ar' ? 'التسجيلات' : 'Enrollments'} fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Opportunities by City */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'ar' ? 'الفرص حسب المدينة' : 'Opportunities by City'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <ComposedChart data={opportunityCityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="city" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      yAxisId="left"
                      dataKey="count" 
                      name={language === 'ar' ? 'عدد الفرص' : 'Opportunities'}
                      fill="#3b82f6" 
                      radius={[4, 4, 0, 0]} 
                    />
                    <Line 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="revenue" 
                      name={language === 'ar' ? 'الإيرادات' : 'Revenue'}
                      stroke="#f59e0b" 
                      strokeWidth={2}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Conversion Funnel */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'ar' ? 'قمع التحويل' : 'Conversion Funnel'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={funnelData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {funnelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Performance Radar */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {language === 'ar' ? 'نظرة عامة على الأداء' : 'Performance Overview'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={radarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar 
                      name={language === 'ar' ? 'الأداء' : 'Performance'} 
                      dataKey="value" 
                      stroke="#8b5cf6" 
                      fill="#8b5cf6" 
                      fillOpacity={0.5} 
                    />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
