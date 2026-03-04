import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';

export type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
}

const translations: Record<Language, Record<string, string>> = {
  ar: {
    // Header
    'nav.home': 'الرئيسية',
    'nav.opportunities': 'الفرص',
    'nav.courses': 'الدورات',
    'nav.guidance': 'الإرشاد',
    'nav.reviews': 'التقييمات',
    'nav.dashboard': 'لوحة التحكم',
    'nav.profile': 'الملف الشخصي',
    'nav.notifications': 'الإشعارات',
    'nav.points': 'النقاط',
    'nav.settings': 'الإعدادات',
    'nav.logout': 'تسجيل الخروج',
    'nav.login': 'دخول/تسجيل',
    
    // Home page - Updated main slogan
    'home.hero.title': 'منصتك الذكية للتربصات المهنية',
    'home.hero.subtitle': 'نبدأ بك من حيث ينتهي الآخرون، ونقدم لك الفرص التي تصنع الفارق',
    'home.hero.slogan': 'نبدأ بك من حيث ينتهي الآخرون، ونقدم لك الفرص التي تصنع الفارق',
    'home.hero.cta': 'ابدأ رحلتك الآن',
    'home.hero.secondary': 'استكشف الفرص',
    'home.search.placeholder': 'ابحث عن تربص، مجال، أو مدينة...',
    'home.stats.opportunities': 'فرصة تربص',
    'home.stats.students': 'طالب مسجل',
    'home.stats.companies': 'شركة شريكة',
    'home.stats.success': 'نسبة النجاح',
    'home.howItWorks': 'كيف تعمل المنصة؟',
    'home.howItWorks.subtitle': 'أربع خطوات بسيطة لبدء مسارك المهني',
    'home.services': 'خدمات المنصة الأساسية',
    'home.services.subtitle': 'كل ما تحتاجه لتجربة تربص ناجحة',
    'home.cta.title': 'جاهز لبدء رحلتك المهنية؟',
    'home.cta.subtitle': 'انضم إلى أكثر من 1000 متربص ناجح استفادوا من منصتنا للحصول على تجربة تربص مميزة',
    
    // Steps
    'steps.1.title': 'سجّل حسابك',
    'steps.1.desc': 'أنشئ حسابك مجاناً في دقيقة واحدة',
    'steps.2.title': 'أكمل ملفك',
    'steps.2.desc': 'أضف مهاراتك وتفضيلاتك للحصول على توصيات',
    'steps.3.title': 'اختر فرصتك',
    'steps.3.desc': 'تصفح الفرص أو دع الذكاء الاصطناعي يقترح لك',
    'steps.4.title': 'احجز وابدأ',
    'steps.4.desc': 'أكّد حجزك وابدأ رحلتك المهنية',
    
    // Services descriptions
    'service.opportunities.desc': 'اكتشف مئات الفرص',
    'service.profile.desc': 'أكمل بياناتك',
    'service.attendance.title': 'سجل الحضور',
    'service.attendance.desc': 'تتبع حضورك',
    'service.ads.title': 'إعلانات المؤسسات',
    'service.ads.desc': 'انشر فرصتك',
    'service.reviews.desc': 'شارك تجربتك',
    'service.location.title': 'تحديد المواقع',
    'service.location.desc': 'أقرب الفرص',
    'service.guidance.desc': 'نصائح مهنية',
    'service.courses.desc': 'طور مهاراتك',
    'service.certificate.title': 'شهادة التربص',
    'service.certificate.desc': 'شهادات معتمدة',
    'service.points.desc': 'اكسب مكافآت',
    'service.chat.title': 'الدردشة',
    'service.chat.desc': 'تواصل مباشر',
    'service.notifications.desc': 'تنبيهات ذكية',
    
    // Innovation section
    'innovation.title': 'ابتكارات المنصة',
    'innovation.subtitle': 'نقدم حلولاً ذكية ومبتكرة لتجربة تربص استثنائية',
    'innovation.ai.title': 'توصيات ذكية بالذكاء الاصطناعي',
    'innovation.ai.desc': 'نظام ذكي يحلل ملفك الشخصي ويقترح الفرص المناسبة',
    'innovation.gamification.title': 'نظام النقاط والمكافآت',
    'innovation.gamification.desc': 'اجمع النقاط، احصل على شارات، وتنافس مع الآخرين',
    'innovation.tracking.title': 'تتبع التقدم المباشر',
    'innovation.tracking.desc': 'تابع حالة طلباتك وتربصاتك لحظة بلحظة',
    'innovation.matching.title': 'مطابقة ذكية',
    'innovation.matching.desc': 'خوارزمية متقدمة لربط الطلاب بالفرص المثالية',
    
    // AI Features
    'ai.title': 'تقنيات الذكاء الاصطناعي',
    'ai.header': 'ذكاء اصطناعي يفهم احتياجاتك',
    'ai.subtitle': 'نستخدم أحدث تقنيات الذكاء الاصطناعي لنوصلك بالفرصة المثالية',
    'ai.matching.title': 'مطابقة ذكية بالذكاء الاصطناعي',
    'ai.matching.desc': 'خوارزمية متطورة تحلل مهاراتك وتفضيلاتك لتوصيلك بالفرص المثالية بنسبة دقة 98%',
    'ai.matching.badge': 'دقة 98%',
    'ai.recommendations.title': 'توصيات مخصصة',
    'ai.recommendations.desc': 'نظام توصيات يتعلم من تفضيلاتك ويقترح الفرص الأنسب لمسارك المهني',
    'ai.recommendations.badge': 'تعلم آلي',
    'ai.analysis.title': 'تحليل المهارات التنبؤي',
    'ai.analysis.desc': 'تحليل ذكي يتنبأ بالمهارات المطلوبة في سوق العمل ويوجهك للتطوير',
    'ai.analysis.badge': 'تحليلات متقدمة',
    'ai.profile.title': 'ملف شخصي ذكي',
    'ai.profile.desc': 'إنشاء تلقائي لملفك المهني مع اقتراحات لتحسينه بناءً على تحليل السوق',
    'ai.profile.badge': 'إنشاء تلقائي',
    
    // Platform Features
    'platform.different': 'لماذا نحن مختلفون؟',
    'platform.first': 'أول منصة رقمية للتربص في الجزائر',
    'platform.first.desc': 'رائدة في رقمنة سوق التربصات',
    'platform.coverage': 'تغطية 58 ولاية',
    'platform.coverage.desc': 'وصول للمناطق الريفية والنائية',
    'platform.certificates': 'شهادات رقمية موثقة',
    'platform.certificates.desc': 'نظام تحقق بتقنية البلوكشين',
    'platform.rewards': 'نظام المكافآت والإنجازات',
    'platform.rewards.desc': 'تحفيز المتربصين بالنقاط والشارات',
    'platform.instant': 'حجز فوري',
    'platform.instant.desc': 'احجز تربصك في أقل من دقيقة',
    'platform.network': 'شبكة مؤسسات موثوقة',
    'platform.network.desc': 'مؤسسات معتمدة ومقيمة',
    
    // Stats
    'stats.accuracy': 'دقة المطابقة',
    'stats.opportunities': 'فرصة تربص',
    'stats.interns': 'متربص ناجح',
    'stats.wilayas': 'ولاية مغطاة',
    
    // Opportunities
    'opportunities.title': 'فرص التربص المتاحة',
    'opportunities.subtitle': 'اكتشف أفضل فرص التربص في مختلف المجالات والمدن الجزائرية',
    'opportunities.search': 'ابحث عن فرصة...',
    'opportunities.filter.city': 'المدينة',
    'opportunities.filter.type': 'النوع',
    'opportunities.filter.all': 'الكل',
    'opportunities.type.short': 'قصير المدى',
    'opportunities.type.summer': 'صيفي',
    'opportunities.type.long': 'طويل المدى',
    'opportunities.spots': 'أماكن متاحة',
    'opportunities.duration': 'المدة',
    'opportunities.weeks': 'أسابيع',
    'opportunities.month': 'شهر',
    'opportunities.months': 'أشهر',
    'opportunities.book': 'احجز الآن',
    'opportunities.details': 'التفاصيل',
    'opportunities.loading': 'جاري التحميل...',
    'opportunities.empty': 'لا توجد فرص متاحة حالياً',
    'opportunities.hero.title': 'اكتشف فرص التربص المثالية',
    'opportunities.hero.subtitle': 'آلاف الفرص في انتظارك عبر 58 ولاية جزائرية',
    'opportunities.cta.title': 'هل أنت مؤسسة تبحث عن متربصين؟',
    'opportunities.cta.subtitle': 'انشر فرص التربص لديك وتواصل مع أفضل الكفاءات',
    'opportunities.cta.button': 'سجل كمؤسسة',
    
    // Auth
    'auth.title': 'مرحباً بك في تربص بلس+',
    'auth.subtitle': 'سجل دخولك أو أنشئ حساباً جديداً',
    'auth.login': 'تسجيل الدخول',
    'auth.register': 'إنشاء حساب',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.fullname': 'الاسم الكامل',
    'auth.role': 'نوع الحساب',
    'auth.role.student': 'طالب/خريج',
    'auth.role.organization': 'مؤسسة/شركة',
    'auth.terms': 'أوافق على شروط الاستخدام وسياسة الخصوصية',
    'auth.submit.login': 'دخول',
    'auth.submit.register': 'تسجيل',
    'auth.demo': 'حسابات للاختبار',
    'auth.demo.student': 'حساب طالب',
    'auth.demo.org': 'حساب مؤسسة',
    'auth.demo.explore': 'استخدم حسابات الاختبار لاستكشاف جميع الميزات',
    'auth.demo.student.desc': 'استكشف الفرص والتقديم',
    'auth.demo.org.desc': 'إدارة الفرص والمتقدمين',
    'auth.terms.agree': 'أوافق على',
    'auth.terms.conditions': 'الشروط والأحكام',
    'auth.privacy.policy': 'سياسة الخصوصية',
    'auth.data.processing': 'أوافق على معالجة بياناتي الشخصية',
    'auth.error': 'خطأ',
    'auth.error.name': 'الاسم مطلوب',
    'auth.error.terms': 'يجب الموافقة على جميع الشروط',
    'auth.error.create': 'حدث خطأ أثناء إنشاء الحساب',
    'auth.error.exists': 'هذا البريد الإلكتروني مسجل مسبقاً',
    'auth.error.credentials': 'بيانات الدخول غير صحيحة',
    'auth.error.invalid': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    'auth.error.demo': 'فشل إنشاء حساب الاختبار',
    'auth.success.created': 'تم إنشاء الحساب بنجاح',
    'auth.success.welcome': 'مرحباً بك في تربص بلس+',
    'auth.success.login': 'تم تسجيل الدخول',
    'auth.success.back': 'مرحباً بعودتك!',
    'auth.success.demo': 'مرحباً بك في حساب الاختبار',
    
    // Dashboard
    'dashboard.welcome': 'مرحباً',
    'dashboard.student.title': 'لوحة تحكم الطالب',
    'dashboard.org.title': 'لوحة تحكم المؤسسة',
    'dashboard.stats.total': 'إجمالي التربصات',
    'dashboard.stats.pending': 'قيد الانتظار',
    'dashboard.stats.completed': 'مكتملة',
    'dashboard.stats.points': 'النقاط',
    'dashboard.stats.level': 'المستوى',
    'dashboard.stats.badges': 'الشارات',
    'dashboard.recent': 'آخر الحجوزات',
    'dashboard.profile.completion': 'اكتمال الملف',
    'dashboard.quick.actions': 'إجراءات سريعة',
    'dashboard.browse': 'تصفح الفرص',
    'dashboard.edit.profile': 'تعديل الملف',
    'dashboard.view.points': 'عرض النقاط',
    
    // Profile
    'profile.title': 'الملف الشخصي',
    'profile.personal': 'المعلومات الشخصية',
    'profile.education': 'التعليم',
    'profile.skills': 'المهارات',
    'profile.preferences': 'التفضيلات',
    'profile.save': 'حفظ التغييرات',
    'profile.cv.analyzer': 'محلل السيرة الذاتية',
    
    // Points
    'points.title': 'نظام النقاط والمكافآت',
    'points.current': 'نقاطك الحالية',
    'points.level': 'مستواك',
    'points.badges': 'شاراتك',
    'points.history': 'سجل النقاط',
    'points.earn': 'كيف تكسب النقاط؟',
    
    // Notifications
    'notifications.title': 'الإشعارات',
    'notifications.empty': 'لا توجد إشعارات جديدة',
    'notifications.mark.read': 'تحديد كمقروء',
    
    // Settings
    'settings.title': 'الإعدادات',
    'settings.language': 'اللغة',
    'settings.privacy': 'الخصوصية',
    'settings.consent': 'الموافقة على معالجة البيانات',
    'settings.save': 'حفظ',
    
    // Guidance
    'guidance.title': 'الإرشاد المهني',
    'guidance.subtitle': 'نصائح وإرشادات لمساعدتك في بناء مسارك المهني',
    
    // Courses
    'courses.title': 'الدورات التدريبية',
    'courses.subtitle': 'طور مهاراتك مع دورات تدريبية متنوعة',
    
    // Common
    'common.loading': 'جاري التحميل...',
    'common.error': 'حدث خطأ',
    'common.success': 'تمت العملية بنجاح',
    'common.cancel': 'إلغاء',
    'common.confirm': 'تأكيد',
    'common.close': 'إغلاق',
    'common.search': 'بحث',
    'common.filter': 'تصفية',
    'common.sort': 'ترتيب',
    'common.view': 'عرض',
    'common.edit': 'تعديل',
    'common.delete': 'حذف',
    'common.add': 'إضافة',
    'common.copy': 'نسخ',
    'common.copied': 'تم النسخ',
    
    // Footer
    'footer.about': 'حول المنصة',
    'footer.contact': 'اتصل بنا',
    'footer.privacy': 'سياسة الخصوصية',
    'footer.terms': 'شروط الاستخدام',
    'footer.rights': 'جميع الحقوق محفوظة',
    'footer.support': 'هل تحتاج مساعدة؟',
    'footer.support.contact': 'تواصل معنا',
    'footer.support.suggestions': 'اقتراحات',
    'footer.support.inquiries': 'استفسارات',
    'footer.support.complaints': 'شكاوى',
    'footer.support.response': 'نرد خلال 24 ساعة، من الأحد إلى الخميس',
    
    // Dialog
    'dialog.services.title': 'ملخص خدمات منصة تربص بلس+',
    'dialog.services.intro': 'تقدم منصة تربص بلس+ مجموعة متنوعة من الخدمات المتكاملة:',
    'dialog.services.opportunities': 'فرص التربص المتنوعة',
    'dialog.services.opportunities.desc': 'آلاف الفرص في جميع التخصصات والولايات',
    'dialog.services.recommendations': 'توصيات ذكية',
    'dialog.services.recommendations.desc': 'الذكاء الاصطناعي يقترح أفضل الفرص لك',
    'dialog.services.rewards': 'نظام المكافآت',
    'dialog.services.rewards.desc': 'اكسب نقاط وشارات مع كل إنجاز',
    'dialog.services.certificates': 'شهادات معتمدة',
    'dialog.services.certificates.desc': 'احصل على شهادة رقمية عند إنهاء التربص',
    
    // Validation
    'validation.email.invalid': 'البريد الإلكتروني غير صالح',
    'validation.password.min': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
  },
  
  en: {
    // Header
    'nav.home': 'Home',
    'nav.opportunities': 'Opportunities',
    'nav.courses': 'Courses',
    'nav.guidance': 'Guidance',
    'nav.reviews': 'Reviews',
    'nav.dashboard': 'Dashboard',
    'nav.profile': 'Profile',
    'nav.notifications': 'Notifications',
    'nav.points': 'Points',
    'nav.settings': 'Settings',
    'nav.logout': 'Logout',
    'nav.login': 'Login',
    
    // Home page - Updated main slogan
    'home.hero.title': 'Your Smart Internship Platform',
    'home.hero.subtitle': 'We start where others end, and offer you opportunities that make a difference',
    'home.hero.slogan': 'We start where others end, and offer you opportunities that make a difference',
    'home.hero.cta': 'Start Your Journey',
    'home.hero.secondary': 'Explore Opportunities',
    'home.search.placeholder': 'Search for internship, field, or city...',
    'home.stats.opportunities': 'Internship Opportunities',
    'home.stats.students': 'Registered Students',
    'home.stats.companies': 'Partner Companies',
    'home.stats.success': 'Success Rate',
    'home.howItWorks': 'How It Works?',
    'home.howItWorks.subtitle': 'Four simple steps to start your career',
    'home.services': 'Core Platform Services',
    'home.services.subtitle': 'Everything you need for a successful internship',
    'home.cta.title': 'Ready to Start Your Career Journey?',
    'home.cta.subtitle': 'Join over 1000 successful interns who benefited from our platform',
    
    // Steps
    'steps.1.title': 'Create Your Account',
    'steps.1.desc': 'Register for free in one minute',
    'steps.2.title': 'Complete Your Profile',
    'steps.2.desc': 'Add your skills and preferences for recommendations',
    'steps.3.title': 'Choose Your Opportunity',
    'steps.3.desc': 'Browse opportunities or let AI suggest for you',
    'steps.4.title': 'Book and Start',
    'steps.4.desc': 'Confirm your booking and begin your career journey',
    
    // Services descriptions
    'service.opportunities.desc': 'Discover hundreds of opportunities',
    'service.profile.desc': 'Complete your data',
    'service.attendance.title': 'Attendance',
    'service.attendance.desc': 'Track attendance',
    'service.ads.title': 'Announcements',
    'service.ads.desc': 'Post your opportunity',
    'service.reviews.desc': 'Share your experience',
    'service.location.title': 'Location',
    'service.location.desc': 'Nearest opportunities',
    'service.guidance.desc': 'Career advice',
    'service.courses.desc': 'Develop your skills',
    'service.certificate.title': 'Certificate',
    'service.certificate.desc': 'Certified certificates',
    'service.points.desc': 'Earn rewards',
    'service.chat.title': 'Chat',
    'service.chat.desc': 'Direct communication',
    'service.notifications.desc': 'Smart alerts',
    
    // Innovation section
    'innovation.title': 'Platform Innovations',
    'innovation.subtitle': 'We offer smart and innovative solutions for an exceptional internship experience',
    'innovation.ai.title': 'AI Recommendations',
    'innovation.ai.desc': 'Intelligent system that analyzes your profile and suggests suitable opportunities',
    'innovation.gamification.title': 'Points & Rewards System',
    'innovation.gamification.desc': 'Collect points, earn badges, and compete with others',
    'innovation.tracking.title': 'Real-time Tracking',
    'innovation.tracking.desc': 'Track your applications and internships status in real-time',
    'innovation.matching.title': 'Smart Matching',
    'innovation.matching.desc': 'Advanced algorithm to connect students with ideal opportunities',
    
    // AI Features
    'ai.title': 'AI Technologies',
    'ai.header': 'AI That Understands Your Needs',
    'ai.subtitle': 'We use cutting-edge AI to connect you with the ideal opportunity',
    'ai.matching.title': 'AI Smart Matching',
    'ai.matching.desc': 'Advanced algorithm analyzing your skills to connect you with ideal opportunities at 98% accuracy',
    'ai.matching.badge': '98% Accuracy',
    'ai.recommendations.title': 'Personalized Recommendations',
    'ai.recommendations.desc': 'Recommendation system learning from your preferences to suggest best career opportunities',
    'ai.recommendations.badge': 'Machine Learning',
    'ai.analysis.title': 'Predictive Skills Analysis',
    'ai.analysis.desc': 'Smart analysis predicting in-demand skills and guiding your development',
    'ai.analysis.badge': 'Advanced Analytics',
    'ai.profile.title': 'Smart Profile',
    'ai.profile.desc': 'Auto-generated professional profile with improvement suggestions based on market analysis',
    'ai.profile.badge': 'Auto-generated',
    
    // Platform Features
    'platform.different': 'Why Are We Different?',
    'platform.first': '1st Digital Internship Platform in Algeria',
    'platform.first.desc': 'Pioneer in digitizing the internship market',
    'platform.coverage': 'Coverage of 58 Wilayas',
    'platform.coverage.desc': 'Access to rural and remote areas',
    'platform.certificates': 'Verified Digital Certificates',
    'platform.certificates.desc': 'Blockchain verification system',
    'platform.rewards': 'Rewards & Achievements System',
    'platform.rewards.desc': 'Motivating interns with points and badges',
    'platform.instant': 'Instant Booking',
    'platform.instant.desc': 'Book your internship in under a minute',
    'platform.network': 'Verified Company Network',
    'platform.network.desc': 'Certified and rated companies',
    
    // Stats
    'stats.accuracy': 'Matching Accuracy',
    'stats.opportunities': 'Internship Opportunities',
    'stats.interns': 'Successful Interns',
    'stats.wilayas': 'Covered Wilayas',
    
    // Opportunities
    'opportunities.title': 'Available Internship Opportunities',
    'opportunities.subtitle': 'Discover the best internship opportunities in various fields and Algerian cities',
    'opportunities.search': 'Search for an opportunity...',
    'opportunities.filter.city': 'City',
    'opportunities.filter.type': 'Type',
    'opportunities.filter.all': 'All',
    'opportunities.type.short': 'Short-term',
    'opportunities.type.summer': 'Summer',
    'opportunities.type.long': 'Long-term',
    'opportunities.spots': 'Available spots',
    'opportunities.duration': 'Duration',
    'opportunities.weeks': 'weeks',
    'opportunities.month': 'month',
    'opportunities.months': 'months',
    'opportunities.book': 'Book Now',
    'opportunities.details': 'Details',
    'opportunities.loading': 'Loading...',
    'opportunities.empty': 'No opportunities available currently',
    'opportunities.hero.title': 'Discover Your Ideal Internship',
    'opportunities.hero.subtitle': 'Thousands of opportunities await you across 58 Algerian wilayas',
    'opportunities.cta.title': 'Are you an organization looking for interns?',
    'opportunities.cta.subtitle': 'Post your internship opportunities and connect with top talent',
    'opportunities.cta.button': 'Register as Organization',
    
    // Auth
    'auth.title': 'Welcome to Taraboss Plus+',
    'auth.subtitle': 'Sign in or create a new account',
    'auth.login': 'Login',
    'auth.register': 'Register',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.fullname': 'Full Name',
    'auth.role': 'Account Type',
    'auth.role.student': 'Student/Graduate',
    'auth.role.organization': 'Company/Organization',
    'auth.terms': 'I agree to the terms of service and privacy policy',
    'auth.submit.login': 'Sign In',
    'auth.submit.register': 'Sign Up',
    'auth.demo': 'Test Accounts',
    'auth.demo.student': 'Student Account',
    'auth.demo.org': 'Company Account',
    'auth.demo.explore': 'Use test accounts to explore all features',
    'auth.demo.student.desc': 'Explore and apply',
    'auth.demo.org.desc': 'Manage opportunities and applicants',
    'auth.terms.agree': 'I agree to',
    'auth.terms.conditions': 'Terms and Conditions',
    'auth.privacy.policy': 'Privacy Policy',
    'auth.data.processing': 'I agree to the processing of my personal data',
    'auth.error': 'Error',
    'auth.error.name': 'Name is required',
    'auth.error.terms': 'You must agree to all terms',
    'auth.error.create': 'Error creating account',
    'auth.error.exists': 'This email is already registered',
    'auth.error.credentials': 'Invalid credentials',
    'auth.error.invalid': 'Incorrect email or password',
    'auth.error.demo': 'Failed to create test account',
    'auth.success.created': 'Account created successfully',
    'auth.success.welcome': 'Welcome to Taraboss Plus+',
    'auth.success.login': 'Logged in',
    'auth.success.back': 'Welcome back!',
    'auth.success.demo': 'Welcome to the test account',
    
    // Dashboard
    'dashboard.welcome': 'Welcome',
    'dashboard.student.title': 'Student Dashboard',
    'dashboard.org.title': 'Organization Dashboard',
    'dashboard.stats.total': 'Total Internships',
    'dashboard.stats.pending': 'Pending',
    'dashboard.stats.completed': 'Completed',
    'dashboard.stats.points': 'Points',
    'dashboard.stats.level': 'Level',
    'dashboard.stats.badges': 'Badges',
    'dashboard.recent': 'Recent Bookings',
    'dashboard.profile.completion': 'Profile Completion',
    'dashboard.quick.actions': 'Quick Actions',
    'dashboard.browse': 'Browse Opportunities',
    'dashboard.edit.profile': 'Edit Profile',
    'dashboard.view.points': 'View Points',
    
    // Profile
    'profile.title': 'Profile',
    'profile.personal': 'Personal Information',
    'profile.education': 'Education',
    'profile.skills': 'Skills',
    'profile.preferences': 'Preferences',
    'profile.save': 'Save Changes',
    'profile.cv.analyzer': 'CV Analyzer',
    
    // Points
    'points.title': 'Points & Rewards System',
    'points.current': 'Your Current Points',
    'points.level': 'Your Level',
    'points.badges': 'Your Badges',
    'points.history': 'Points History',
    'points.earn': 'How to Earn Points?',
    
    // Notifications
    'notifications.title': 'Notifications',
    'notifications.empty': 'No new notifications',
    'notifications.mark.read': 'Mark as read',
    
    // Settings
    'settings.title': 'Settings',
    'settings.language': 'Language',
    'settings.privacy': 'Privacy',
    'settings.consent': 'Data Processing Consent',
    'settings.save': 'Save',
    
    // Guidance
    'guidance.title': 'Career Guidance',
    'guidance.subtitle': 'Tips and guidance to help you build your career path',
    
    // Courses
    'courses.title': 'Training Courses',
    'courses.subtitle': 'Develop your skills with diverse training courses',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'An error occurred',
    'common.success': 'Operation successful',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.close': 'Close',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.sort': 'Sort',
    'common.view': 'View',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.add': 'Add',
    'common.copy': 'Copy',
    'common.copied': 'Copied',
    
    // Footer
    'footer.about': 'About',
    'footer.contact': 'Contact',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.rights': 'All rights reserved',
    'footer.support': 'Need help?',
    'footer.support.contact': 'Contact Us',
    'footer.support.suggestions': 'Suggestions',
    'footer.support.inquiries': 'Inquiries',
    'footer.support.complaints': 'Complaints',
    'footer.support.response': 'We respond within 24 hours, Sunday to Thursday',
    
    // Dialog
    'dialog.services.title': 'Taraboss Plus+ Services Summary',
    'dialog.services.intro': 'Taraboss Plus+ offers a variety of integrated services:',
    'dialog.services.opportunities': 'Diverse Internship Opportunities',
    'dialog.services.opportunities.desc': 'Thousands of opportunities in all specialties and wilayas',
    'dialog.services.recommendations': 'Smart Recommendations',
    'dialog.services.recommendations.desc': 'AI suggests the best opportunities for you',
    'dialog.services.rewards': 'Rewards System',
    'dialog.services.rewards.desc': 'Earn points and badges with each achievement',
    'dialog.services.certificates': 'Certified Certificates',
    'dialog.services.certificates.desc': 'Get a digital certificate upon completion',
    
    // Validation
    'validation.email.invalid': 'Invalid email',
    'validation.password.min': 'Password must be at least 6 characters',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    // If French was saved, default to Arabic
    if (saved === 'fr') return 'ar';
    return (saved as Language) || 'ar';
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  }, []);

  const t = useCallback((key: string): string => {
    return translations[language][key] || key;
  }, [language]);

  const dir: 'rtl' | 'ltr' = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language, dir]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t,
    dir
  }), [language, setLanguage, t, dir]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
