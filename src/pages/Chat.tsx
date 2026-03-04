import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Send, User, Building, MessageCircle, Phone, Mail } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import HeroSection from "@/components/shared/HeroSection";
import AnimatedSection from "@/components/shared/AnimatedSection";
import chatHeroImage from "@/assets/chat-hero.png";

export default function Chat() {
  const { language } = useLanguage();
  const [messages, setMessages] = useState<{ from: 'me' | 'other'; text: string; sender?: string; time?: string }[]>([
    { from: 'other', text: language === 'ar' ? 'مرحبًا بك في منصة تربص بلس! نحن سعداء بانضمامك إلينا.' : 'Welcome to Taraboss Plus platform! We are happy to have you.', sender: language === 'ar' ? 'فريق الدعم' : 'Support Team', time: '14:30' },
    { from: 'other', text: language === 'ar' ? 'نود بعض التوضيحات حول سيرتك الذاتية المرفقة. هل يمكنك إضافة المزيد من التفاصيل حول خبراتك السابقة؟' : 'We would like some clarifications about your attached CV. Can you add more details about your previous experiences?', sender: language === 'ar' ? 'شركة XYZ' : 'XYZ Company', time: '14:35' },
    { from: 'me', text: language === 'ar' ? 'شكرًا لكم. لقد قمت بتحديث السيرة الذاتية وأضفت تفاصيل أكثر حول التدريبات التي حضرتها.' : 'Thank you. I have updated my CV and added more details about the training I attended.', time: '14:40' },
    { from: 'other', text: language === 'ar' ? 'ممتاز! نقدر سرعة استجابتك. سنقوم بمراجعة الملف المحدث ونعود إليك خلال 24 ساعة.' : 'Excellent! We appreciate your quick response. We will review the updated file and get back to you within 24 hours.', sender: language === 'ar' ? 'شركة XYZ' : 'XYZ Company', time: '14:45' },
    { from: 'me', text: language === 'ar' ? 'بانتظار ردكم. وشكرًا لكم على هذه الفرصة الرائعة.' : 'Awaiting your response. Thank you for this great opportunity.', time: '14:50' },
    { from: 'other', text: language === 'ar' ? 'لديك إشعار جديد: تم قبول طلبك في تربص التسويق الرقمي! تهانينا 🎉' : 'New notification: Your application for Digital Marketing internship has been accepted! Congratulations 🎉', sender: language === 'ar' ? 'النظام' : 'System', time: '15:20' },
    { from: 'other', text: language === 'ar' ? 'مرحبًا، نحتاج لتحديد موعد المقابلة الشخصية. هل أنت متاح يوم الأحد الساعة 10 صباحًا؟' : 'Hello, we need to schedule a personal interview. Are you available on Sunday at 10 AM?', sender: language === 'ar' ? 'مكتب ABC للمحاسبة' : 'ABC Accounting Office', time: '16:00' },
  ]);
  const [input, setInput] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  
  useEffect(() => { 
    document.title = language === 'ar' ? "الدردشة والرسائل | تربص بلس" : "Chat & Messages | Taraboss Plus"; 
  }, [language]);

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages([...messages, { from: 'me', text: input, time: new Date().toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' }) }]);
    setInput("");
  };

  const sendSupportMessage = () => {
    if (!supportMessage.trim()) return;
    const ticketNumber = `SUP-${Date.now().toString().slice(-6)}`;
    const alertMessage = language === 'ar' 
      ? `تم إرسال رسالتك للدعم!\nرقم التتبع: ${ticketNumber}\nسنرد عليك خلال 24 ساعة.`
      : `Your message has been sent to support!\nTracking number: ${ticketNumber}\nWe will respond within 24 hours.`;
    alert(alertMessage);
    setSupportMessage("");
  };

  return (
    <section>
      {/* Hero Section */}
      <HeroSection
        image={chatHeroImage}
        title={language === 'ar' ? 'الدردشة والتواصل' : 'Chat & Communication'}
        subtitle={language === 'ar' 
          ? 'تواصل مباشر مع المؤسسات وفريق الدعم - رسائل فورية وإشعارات ذكية'
          : 'Direct communication with organizations and support team - Instant messages and smart notifications'}
        height="sm"
      />

      <div className="container mx-auto px-4 py-10">
        <AnimatedSection animation="fade-up">
          <Tabs defaultValue="chats" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="chats">{language === 'ar' ? 'المحادثات النشطة' : 'Active Chats'}</TabsTrigger>
              <TabsTrigger value="support">{language === 'ar' ? 'خدمة الدعم' : 'Support'}</TabsTrigger>
              <TabsTrigger value="notifications">{language === 'ar' ? 'الإشعارات' : 'Notifications'}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="chats" className="space-y-4">
              {/* قائمة المحادثات */}
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="md:col-span-1 shadow-card border-primary/10">
                  <CardHeader>
                    <CardTitle className="text-lg">{language === 'ar' ? 'المحادثات' : 'Conversations'}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 cursor-pointer hover:bg-primary/15 transition-colors">
                      <div className="flex items-center gap-2 mb-1">
                        <Building className="w-4 h-4 text-primary" />
                        <span className="font-medium text-sm">{language === 'ar' ? 'شركة XYZ' : 'XYZ Company'}</span>
                        <Badge variant="secondary" className="text-xs">{language === 'ar' ? 'جديد' : 'New'}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{language === 'ar' ? 'نعود إليك خلال 24 ساعة...' : 'We will get back to you within 24 hours...'}</p>
                    </div>
                    
                    <div className="p-3 rounded-lg bg-accent/10 cursor-pointer hover:bg-accent/15 transition-colors">
                      <div className="flex items-center gap-2 mb-1">
                        <Building className="w-4 h-4 text-primary" />
                        <span className="font-medium text-sm">{language === 'ar' ? 'مكتب ABC' : 'ABC Office'}</span>
                        <Badge variant="destructive" className="text-xs">{language === 'ar' ? 'عاجل' : 'Urgent'}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{language === 'ar' ? 'موعد المقابلة الشخصية...' : 'Personal interview appointment...'}</p>
                    </div>
                    
                    <div className="p-3 rounded-lg bg-accent/10 cursor-pointer hover:bg-accent/15 transition-colors">
                      <div className="flex items-center gap-2 mb-1">
                        <User className="w-4 h-4 text-primary" />
                        <span className="font-medium text-sm">{language === 'ar' ? 'فريق الدعم' : 'Support Team'}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{language === 'ar' ? 'مرحبًا بك في المنصة...' : 'Welcome to the platform...'}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* نافذة المحادثة */}
                <Card className="md:col-span-2 shadow-card border-primary/10">
                  <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                    <div className="flex items-center gap-2">
                      <Building className="w-5 h-5 text-primary" />
                      <div>
                        <CardTitle className="text-base">{language === 'ar' ? 'شركة XYZ - التسويق الرقمي' : 'XYZ Company - Digital Marketing'}</CardTitle>
                        <p className="text-xs text-muted-foreground">{language === 'ar' ? 'نشط الآن' : 'Active now'}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="h-[320px] overflow-y-auto space-y-3 border rounded-lg p-3 bg-muted/20">
                      {messages.map((m, i) => (
                        <div key={i} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-3 rounded-lg ${
                            m.from === 'me' 
                              ? 'bg-primary text-primary-foreground ml-auto' 
                              : 'bg-background border shadow-sm'
                          }`}>
                            {m.sender && (
                              <p className={`text-xs font-medium mb-1 ${m.from === 'me' ? 'text-primary-foreground/80' : 'text-primary'}`}>
                                {m.sender}
                              </p>
                            )}
                            <p className="text-sm">{m.text}</p>
                            {m.time && (
                              <p className={`text-xs mt-1 ${m.from === 'me' ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>
                                {m.time}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input 
                        dir={language === 'ar' ? 'rtl' : 'ltr'}
                        value={input} 
                        onChange={(e) => setInput(e.target.value)} 
                        placeholder={language === 'ar' ? 'اكتب رسالة...' : 'Type a message...'} 
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      />
                      <Button onClick={sendMessage} size="icon">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="support" className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                {/* نموذج الدعم */}
                <Card className="shadow-card border-primary/10">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="text-primary" />
                      {language === 'ar' ? 'راسل فريق الدعم' : 'Contact Support Team'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <Button variant="outline" size="sm">
                        💡 {language === 'ar' ? 'اقتراح' : 'Suggestion'}
                      </Button>
                      <Button variant="outline" size="sm">
                        ❓ {language === 'ar' ? 'استفسار' : 'Inquiry'}
                      </Button>
                      <Button variant="outline" size="sm">
                        ⚠️ {language === 'ar' ? 'شكوى' : 'Complaint'}
                      </Button>
                      <Button variant="outline" size="sm">
                        🐛 {language === 'ar' ? 'مشكلة تقنية' : 'Technical Issue'}
                      </Button>
                    </div>
                    <textarea
                      className="w-full min-h-[120px] p-3 border rounded-lg resize-none bg-background"
                      placeholder={language === 'ar' ? 'اكتب رسالتك هنا...' : 'Write your message here...'}
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      dir={language === 'ar' ? 'rtl' : 'ltr'}
                    />
                    <Button onClick={sendSupportMessage} className="w-full">
                      {language === 'ar' ? 'إرسال للدعم' : 'Send to Support'}
                    </Button>
                  </CardContent>
                </Card>

                {/* معلومات الاتصال */}
                <Card className="shadow-card border-primary/10">
                  <CardHeader>
                    <CardTitle>{language === 'ar' ? 'طرق التواصل الأخرى' : 'Other Contact Methods'}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <Phone className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">{language === 'ar' ? 'الهاتف' : 'Phone'}</p>
                        <p className="text-sm text-muted-foreground">023 45 67 89</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <Mail className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">{language === 'ar' ? 'البريد الإلكتروني' : 'Email'}</p>
                        <p className="text-sm text-muted-foreground">support@tarabossplus.dz</p>
                      </div>
                    </div>
                    <div className="p-3 border rounded-lg bg-muted/50">
                      <p className="text-sm font-medium mb-1">{language === 'ar' ? 'ساعات العمل' : 'Working Hours'}</p>
                      <p className="text-xs text-muted-foreground">{language === 'ar' ? 'السبت - الخميس: 8:00 - 17:00' : 'Saturday - Thursday: 8:00 - 17:00'}</p>
                      <p className="text-xs text-muted-foreground">{language === 'ar' ? 'الجمعة: مغلق' : 'Friday: Closed'}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-4">
              <Card className="shadow-card border-primary/10">
                <CardHeader>
                  <CardTitle>{language === 'ar' ? 'الإشعارات الأخيرة' : 'Recent Notifications'}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{language === 'ar' ? 'تم قبول طلبك في تربص التسويق الرقمي' : 'Your application for Digital Marketing internship has been accepted'}</p>
                      <p className="text-xs text-muted-foreground">{language === 'ar' ? 'منذ ساعتين • شركة XYZ' : '2 hours ago • XYZ Company'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{language === 'ar' ? 'فرصة جديدة تناسب تخصصك' : 'New opportunity matching your specialty'}</p>
                      <p className="text-xs text-muted-foreground">{language === 'ar' ? 'منذ 4 ساعات • تربص محاسبة - مكتب ABC' : '4 hours ago • Accounting internship - ABC Office'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{language === 'ar' ? 'حصلت على 50 نقطة لإنهاء تربص سابق' : 'You earned 50 points for completing a previous internship'}</p>
                      <p className="text-xs text-muted-foreground">{language === 'ar' ? 'أمس • نظام النقاط' : 'Yesterday • Points System'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </AnimatedSection>
      </div>
    </section>
  );
}
