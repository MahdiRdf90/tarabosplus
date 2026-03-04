import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from 'recharts';

interface Profile {
  role: string;
  created_at: string;
}

interface Booking {
  status: string | null;
  created_at: string | null;
}

interface Opportunity {
  domain: string;
  type: string;
  is_active: boolean | null;
}

interface AdminChartsSectionProps {
  profiles: Profile[];
  bookings: Booking[];
  opportunities: Opportunity[];
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

export default function AdminChartsSection({ profiles, bookings, opportunities }: AdminChartsSectionProps) {
  const { language } = useLanguage();

  // User distribution by role
  const roleData = [
    {
      name: language === 'ar' ? 'طلاب' : 'Students',
      value: profiles.filter(p => p.role === 'student').length
    },
    {
      name: language === 'ar' ? 'مؤسسات' : 'Organizations',
      value: profiles.filter(p => p.role === 'organization').length
    }
  ];

  // Booking status distribution
  const statusData = [
    {
      name: language === 'ar' ? 'معلق' : 'Pending',
      value: bookings.filter(b => b.status === 'pending').length
    },
    {
      name: language === 'ar' ? 'مقبول' : 'Confirmed',
      value: bookings.filter(b => b.status === 'confirmed').length
    },
    {
      name: language === 'ar' ? 'منتهٍ' : 'Completed',
      value: bookings.filter(b => b.status === 'completed').length
    },
    {
      name: language === 'ar' ? 'مرفوض' : 'Cancelled',
      value: bookings.filter(b => b.status === 'cancelled').length
    }
  ].filter(d => d.value > 0);

  // Opportunities by domain
  const domainData = opportunities.reduce((acc, opp) => {
    const domain = opp.domain;
    const existing = acc.find(d => d.domain === domain);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ domain, count: 1 });
    }
    return acc;
  }, [] as { domain: string; count: number }[]);

  // Opportunities by type
  const typeLabels: Record<string, { ar: string; en: string }> = {
    internship: { ar: 'تربص', en: 'Internship' },
    training: { ar: 'تدريب', en: 'Training' },
    professional: { ar: 'تكوين مهني', en: 'Professional' },
  };

  const typeData = opportunities.reduce((acc, opp) => {
    const type = opp.type;
    const existing = acc.find(d => d.type === type);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ 
        type, 
        name: typeLabels[type]?.[language] || type,
        count: 1 
      });
    }
    return acc;
  }, [] as { type: string; name: string; count: number }[]);

  // Monthly registrations (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    const month = date.toLocaleString(language === 'ar' ? 'ar' : 'en', { month: 'short' });
    const year = date.getFullYear();
    const monthStart = new Date(year, date.getMonth(), 1);
    const monthEnd = new Date(year, date.getMonth() + 1, 0);

    const count = profiles.filter(p => {
      const createdAt = new Date(p.created_at);
      return createdAt >= monthStart && createdAt <= monthEnd;
    }).length;

    return { month, count };
  });

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* User Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {language === 'ar' ? 'توزيع المستخدمين' : 'User Distribution'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={roleData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {roleData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Booking Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {language === 'ar' ? 'حالات الطلبات' : 'Booking Status'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {statusData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Opportunities by Type */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {language === 'ar' ? 'الفرص حسب النوع' : 'Opportunities by Type'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={typeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Monthly Registrations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {language === 'ar' ? 'التسجيلات الشهرية' : 'Monthly Registrations'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                dot={{ fill: '#8b5cf6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
