import { useEffect, useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { Briefcase, Users, Building2, Award, TrendingUp, MapPin } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

interface StatItemProps {
  icon: React.ElementType;
  value: number;
  label: string;
  suffix?: string;
  delay?: number;
}

function AnimatedNumber({ value, duration = 2000 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    
    let startTime: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * value));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }, [isInView, value, duration]);

  return <span ref={ref}>{count.toLocaleString()}</span>;
}

function StatItem({ icon: Icon, value, label, suffix = "", delay = 0 }: StatItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      viewport={{ once: true }}
    >
      <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 border-primary/20 bg-gradient-to-br from-background to-primary/5">
        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
        <CardContent className="pt-6 pb-4 relative">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg">
              <Icon className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-extrabold text-foreground">
                <AnimatedNumber value={value} />
                {suffix}
              </p>
              <p className="text-sm text-muted-foreground font-medium">{label}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function AnimatedStats() {
  const { language } = useLanguage();
  
  const stats = [
    { 
      icon: Briefcase, 
      value: 1250, 
      label: language === 'ar' ? 'فرصة تربص' : 'Internship Opportunities',
      suffix: '+'
    },
    { 
      icon: Users, 
      value: 3500, 
      label: language === 'ar' ? 'طالب مسجل' : 'Registered Students',
      suffix: '+'
    },
    { 
      icon: Building2, 
      value: 180, 
      label: language === 'ar' ? 'مؤسسة شريكة' : 'Partner Organizations',
      suffix: '+'
    },
    { 
      icon: MapPin, 
      value: 58, 
      label: language === 'ar' ? 'ولاية مغطاة' : 'Wilayas Covered',
      suffix: ''
    },
    { 
      icon: Award, 
      value: 2100, 
      label: language === 'ar' ? 'شهادة صادرة' : 'Certificates Issued',
      suffix: '+'
    },
    { 
      icon: TrendingUp, 
      value: 98, 
      label: language === 'ar' ? 'نسبة الرضا' : 'Satisfaction Rate',
      suffix: '%'
    },
  ];

  // Data for pie chart - opportunities by domain
  const domainData = [
    { name: language === 'ar' ? 'تكنولوجيا' : 'Technology', value: 35, color: 'hsl(275, 83%, 70%)' },
    { name: language === 'ar' ? 'إدارة' : 'Management', value: 25, color: 'hsl(210, 83%, 60%)' },
    { name: language === 'ar' ? 'صحة' : 'Health', value: 20, color: 'hsl(150, 60%, 50%)' },
    { name: language === 'ar' ? 'تعليم' : 'Education', value: 12, color: 'hsl(45, 90%, 55%)' },
    { name: language === 'ar' ? 'أخرى' : 'Others', value: 8, color: 'hsl(0, 0%, 70%)' },
  ];

  // Data for bar chart - registrations by month
  const monthlyData = [
    { name: language === 'ar' ? 'يناير' : 'Jan', students: 150, organizations: 12 },
    { name: language === 'ar' ? 'فبراير' : 'Feb', students: 220, organizations: 18 },
    { name: language === 'ar' ? 'مارس' : 'Mar', students: 380, organizations: 25 },
    { name: language === 'ar' ? 'أبريل' : 'Apr', students: 450, organizations: 30 },
    { name: language === 'ar' ? 'مايو' : 'May', students: 520, organizations: 35 },
    { name: language === 'ar' ? 'يونيو' : 'Jun', students: 680, organizations: 42 },
  ];

  return (
    <section className="py-16 bg-gradient-to-b from-background via-primary/5 to-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            <span className="text-gradient">
              {language === 'ar' ? 'إحصائيات المنصة' : 'Platform Statistics'}
            </span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {language === 'ar' 
              ? 'أرقام حقيقية تعكس ثقة الطلاب والمؤسسات في منصة تربص بلس'
              : 'Real numbers reflecting the trust of students and organizations in Taraboss Plus'}
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-12">
          {stats.map((stat, index) => (
            <StatItem
              key={index}
              icon={stat.icon}
              value={stat.value}
              label={stat.label}
              suffix={stat.suffix}
              delay={index * 0.1}
            />
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Pie Chart - Opportunities by Domain */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Card className="border-primary/20 h-full">
              <CardContent className="pt-6">
                <h3 className="text-lg font-bold mb-4 text-center">
                  {language === 'ar' ? 'الفرص حسب التخصص' : 'Opportunities by Domain'}
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={domainData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {domainData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-3 mt-4">
                  {domainData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Bar Chart - Monthly Growth */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Card className="border-primary/20 h-full">
              <CardContent className="pt-6">
                <h3 className="text-lg font-bold mb-4 text-center">
                  {language === 'ar' ? 'نمو التسجيلات الشهري' : 'Monthly Registration Growth'}
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} barGap={2}>
                      <XAxis 
                        dataKey="name" 
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        tick={{ fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar 
                        dataKey="students" 
                        name={language === 'ar' ? 'طلاب' : 'Students'}
                        fill="hsl(275, 83%, 70%)" 
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar 
                        dataKey="organizations" 
                        name={language === 'ar' ? 'مؤسسات' : 'Organizations'}
                        fill="hsl(210, 83%, 60%)" 
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(275, 83%, 70%)' }} />
                    <span className="text-muted-foreground">{language === 'ar' ? 'الطلاب' : 'Students'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'hsl(210, 83%, 60%)' }} />
                    <span className="text-muted-foreground">{language === 'ar' ? 'المؤسسات' : 'Organizations'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
