// Simple opportunity data for Arabic and English

export interface OpportunityReview {
  name_ar: string;
  name_en: string;
  title_ar: string;
  title_en: string;
  rating: number;
  comment_ar: string;
  comment_en: string;
  timeAgo_ar: string;
  timeAgo_en: string;
}

export interface OpportunityData {
  id: string;
  title_ar: string;
  title_en: string;
  domain_ar: string;
  domain_en: string;
  city_ar: string;
  city_en: string;
  type_ar: string;
  type_en: string;
  description_ar: string;
  description_en: string;
  company_ar: string;
  company_en: string;
  schedule_ar: string;
  schedule_en: string;
  requirements_ar: string[];
  requirements_en: string[];
  benefits_ar: string[];
  benefits_en: string[];
  reviews: OpportunityReview[];
  rating: number;
  price: number;
  available_spots: number;
  max_spots: number;
  duration_weeks: number;
}

export const opportunitiesData: OpportunityData[] = [
  {
    id: "1",
    title_ar: "تربص مسيرة روضة",
    title_en: "Kindergarten Management Internship",
    domain_ar: "التربية",
    domain_en: "Education",
    city_ar: "سطيف",
    city_en: "Setif",
    type_ar: "قصير المدة",
    type_en: "Short-term",
    description_ar: "تربص شامل في إدارة الروضة وتعليم الأطفال الصغار مع خبرة عملية.",
    description_en: "Comprehensive internship in kindergarten management and early childhood education.",
    company_ar: "روضة الآيات",
    company_en: "Al-Ayat Kindergarten",
    schedule_ar: "دوام صباحي - 4 ساعات يوميًا (08:00 - 12:00)",
    schedule_en: "Morning shift - 4 hours daily (08:00 - 12:00)",
    requirements_ar: ["حب الأطفال والتعامل معهم", "الصبر والمرونة", "مهارات التواصل", "المعرفة الأساسية بعلم النفس التربوي"],
    requirements_en: ["Love for children", "Patience and flexibility", "Communication skills", "Basic educational psychology knowledge"],
    benefits_ar: ["شهادة مسيرة روضة معتمدة", "خبرة عملية مع الأطفال", "تدريب على إعداد الأنشطة", "إمكانية التوظيف"],
    benefits_en: ["Certified kindergarten manager certificate", "Practical experience with children", "Activity preparation training", "Employment opportunity"],
    reviews: [
      { name_ar: "أحمد محمد", name_en: "Ahmed Mohamed", title_ar: "متربص سابق", title_en: "Former intern", rating: 5, comment_ar: "تجربة ممتازة جداً!", comment_en: "Excellent experience!", timeAgo_ar: "منذ شهرين", timeAgo_en: "2 months ago" }
    ],
    rating: 5.0,
    price: 500,
    available_spots: 3,
    max_spots: 5,
    duration_weeks: 4,
  },
  {
    id: "2",
    title_ar: "تربص علم النفس",
    title_en: "Psychology Internship",
    domain_ar: "علم النفس",
    domain_en: "Psychology",
    city_ar: "سوق أهراس",
    city_en: "Souk Ahras",
    type_ar: "طويل المدة",
    type_en: "Long-term",
    description_ar: "تربص متخصص في العلاج النفسي والاستشارة النفسية مع حالات حقيقية.",
    description_en: "Specialized internship in psychotherapy and psychological counseling.",
    company_ar: "عيادة الأفق الجميل",
    company_en: "Beautiful Horizon Clinic",
    schedule_ar: "دوام جزئي - 5 ساعات يوميًا (13:00 - 18:00)",
    schedule_en: "Part-time - 5 hours daily (13:00 - 18:00)",
    requirements_ar: ["تخصص علم النفس", "المعرفة بتقنيات العلاج", "السرية المهنية", "مهارات الاستماع"],
    requirements_en: ["Psychology major", "Knowledge of therapy techniques", "Professional confidentiality", "Listening skills"],
    benefits_ar: ["خبرة إكلينيكية حقيقية", "شهادة معتمدة", "إشراف متخصص", "فرصة توظيف"],
    benefits_en: ["Real clinical experience", "Certified certificate", "Specialized supervision", "Employment opportunity"],
    reviews: [
      { name_ar: "خديجة العربي", name_en: "Khadija Larbi", title_ar: "أخصائية نفسية", title_en: "Psychologist", rating: 5, comment_ar: "تربص رائع في العلاج النفسي!", comment_en: "Amazing psychotherapy internship!", timeAgo_ar: "منذ شهر", timeAgo_en: "1 month ago" }
    ],
    rating: 4.3,
    price: 1200,
    available_spots: 2,
    max_spots: 4,
    duration_weeks: 12,
  },
  {
    id: "3",
    title_ar: "تربص التحليل الإحصائي",
    title_en: "Statistical Analysis Internship",
    domain_ar: "الإحصاء",
    domain_en: "Statistics",
    city_ar: "المسيلة",
    city_en: "M'sila",
    type_ar: "قصير المدة",
    type_en: "Short-term",
    description_ar: "تعلم استخدام برامج التحليل الإحصائي SPSS وExcel في مشاريع حقيقية.",
    description_en: "Learn to use statistical analysis software like SPSS and Excel.",
    company_ar: "مكتب الأنيس",
    company_en: "Al-Anis Office",
    schedule_ar: "دوام مرن - 3 ساعات يوميًا",
    schedule_en: "Flexible schedule - 3 hours daily",
    requirements_ar: ["أساسيات الإحصاء", "معرفة Excel", "مهارات الحاسوب", "دقة في العمل"],
    requirements_en: ["Statistics basics", "Excel knowledge", "Computer skills", "Attention to detail"],
    benefits_ar: ["إتقان SPSS", "شهادة تحليل البيانات", "مشاريع حقيقية", "مهارات مطلوبة في السوق"],
    benefits_en: ["SPSS mastery", "Data analysis certificate", "Real projects", "In-demand market skills"],
    reviews: [
      { name_ar: "محمد شريف", name_en: "Mohamed Cherif", title_ar: "محلل بيانات", title_en: "Data analyst", rating: 5, comment_ar: "أفضل تربص في التحليل الإحصائي!", comment_en: "Best statistical analysis internship!", timeAgo_ar: "منذ 3 أسابيع", timeAgo_en: "3 weeks ago" }
    ],
    rating: 5.0,
    price: 500,
    available_spots: 4,
    max_spots: 6,
    duration_weeks: 6,
  },
  {
    id: "4",
    title_ar: "تربص أرطوفونيا",
    title_en: "Speech Therapy Internship",
    domain_ar: "الأرطوفونيا",
    domain_en: "Speech Therapy",
    city_ar: "جيجل",
    city_en: "Jijel",
    type_ar: "طويل المدة",
    type_en: "Long-term",
    description_ar: "تربص في علاج اضطرابات الكلام واللغة مع حالات متنوعة.",
    description_en: "Internship in treating speech and language disorders.",
    company_ar: "عيادة الأمل",
    company_en: "Al-Amal Clinic",
    schedule_ar: "دوام صباحي - 6 ساعات يوميًا",
    schedule_en: "Morning shift - 6 hours daily",
    requirements_ar: ["تخصص أرطوفونيا", "مهارات التعامل مع المرضى", "الصبر والدقة", "القدرة على العمل مع الأطفال"],
    requirements_en: ["Speech therapy major", "Patient handling skills", "Patience and precision", "Ability to work with children"],
    benefits_ar: ["شهادة معتمدة في الأرطوفونيا", "خبرة عملية في التشخيص", "تدريب على أحدث المعدات", "إمكانية فتح عيادة خاصة"],
    benefits_en: ["Certified speech therapy certificate", "Practical diagnostic experience", "Latest equipment training", "Private clinic possibility"],
    reviews: [
      { name_ar: "زينب حمادي", name_en: "Zeinab Hammadi", title_ar: "أخصائية أرطوفونيا", title_en: "Speech therapist", rating: 5, comment_ar: "تربص استثنائي!", comment_en: "Exceptional internship!", timeAgo_ar: "منذ شهر", timeAgo_en: "1 month ago" }
    ],
    rating: 4.6,
    price: 1200,
    available_spots: 1,
    max_spots: 3,
    duration_weeks: 16,
  },
  {
    id: "5",
    title_ar: "تربص صيدلة",
    title_en: "Pharmacy Internship",
    domain_ar: "الصيدلة",
    domain_en: "Pharmacy",
    city_ar: "عنابة",
    city_en: "Annaba",
    type_ar: "صيفي",
    type_en: "Summer",
    description_ar: "تربص عملي في الصيدلة الإكلينيكية وخدمة العملاء.",
    description_en: "Practical internship in clinical pharmacy and customer service.",
    company_ar: "صيدلية الشفاء",
    company_en: "Al-Shifa Pharmacy",
    schedule_ar: "دوام مسائي - 5 ساعات يوميًا",
    schedule_en: "Evening shift - 5 hours daily",
    requirements_ar: ["طلاب صيدلة سنة رابعة أو خامسة", "معرفة بعلم الأدوية", "مهارات التواصل", "الدقة في العمل"],
    requirements_en: ["Pharmacy students 4th or 5th year", "Pharmacology knowledge", "Communication skills", "Work precision"],
    benefits_ar: ["شهادة تدريب في الصيدلة", "خبرة عملية في صرف الأدوية", "تدريب على برامج الصيدلة", "معرفة بالتشريعات"],
    benefits_en: ["Pharmacy training certificate", "Dispensing experience", "Pharmacy software training", "Regulations knowledge"],
    reviews: [
      { name_ar: "حسام الدين قريشي", name_en: "Houssam Korichi", title_ar: "صيدلي", title_en: "Pharmacist", rating: 4, comment_ar: "تربص مفيد جداً!", comment_en: "Very useful internship!", timeAgo_ar: "منذ 3 أسابيع", timeAgo_en: "3 weeks ago" }
    ],
    rating: 3.9,
    price: 800,
    available_spots: 2,
    max_spots: 4,
    duration_weeks: 8,
  },
  {
    id: "6",
    title_ar: "تربص خياطة",
    title_en: "Tailoring Internship",
    domain_ar: "الحرف",
    domain_en: "Crafts",
    city_ar: "ميلة",
    city_en: "Mila",
    type_ar: "طويل المدة",
    type_en: "Long-term",
    description_ar: "تعلم فنون الخياطة التقليدية والعصرية على يد خبراء.",
    description_en: "Learn traditional and modern tailoring arts from experts.",
    company_ar: "ورشة البيان",
    company_en: "Al-Bayan Workshop",
    schedule_ar: "دوام كامل - 8 ساعات يوميًا",
    schedule_en: "Full-time - 8 hours daily",
    requirements_ar: ["حب العمل اليدوي", "الدقة والانتباه للتفاصيل", "مهارات الرسم", "القدرة على الوقوف طويلاً"],
    requirements_en: ["Love for handcraft", "Attention to detail", "Drawing skills", "Ability to stand long"],
    benefits_ar: ["شهادة في الخياطة والتفصيل", "إتقان الماكينات الصناعية", "مهارات تصميم الأزياء", "قدرة على فتح ورشة خاصة"],
    benefits_en: ["Tailoring certificate", "Industrial machine mastery", "Fashion design skills", "Own workshop ability"],
    reviews: [
      { name_ar: "نادية مرابط", name_en: "Nadia Mrabat", title_ar: "خياطة محترفة", title_en: "Professional tailor", rating: 5, comment_ar: "تربص رائع!", comment_en: "Amazing internship!", timeAgo_ar: "منذ أسبوعين", timeAgo_en: "2 weeks ago" }
    ],
    rating: 4.9,
    price: 1200,
    available_spots: 1,
    max_spots: 5,
    duration_weeks: 20,
  },
  {
    id: "7",
    title_ar: "تربص المحاسبة",
    title_en: "Accounting Internship",
    domain_ar: "المحاسبة",
    domain_en: "Accounting",
    city_ar: "الجزائر",
    city_en: "Algiers",
    type_ar: "صيفي",
    type_en: "Summer",
    description_ar: "تربص في المحاسبة المالية وإعداد التقارير المالية.",
    description_en: "Internship in financial accounting and financial reporting.",
    company_ar: "مكتب المحاسبة المتحدة",
    company_en: "United Accounting Office",
    schedule_ar: "دوام صباحي - 6 ساعات يوميًا",
    schedule_en: "Morning shift - 6 hours daily",
    requirements_ar: ["تخصص محاسبة أو مالية", "إتقان Excel", "معرفة بالقوانين المحاسبية", "دقة في الأرقام"],
    requirements_en: ["Accounting or finance major", "Excel mastery", "Accounting laws knowledge", "Precision with numbers"],
    benefits_ar: ["شهادة معتمدة في المحاسبة", "خبرة في إعداد الميزانيات", "مهارات التقارير المالية", "فرص توظيف مباشرة"],
    benefits_en: ["Certified accounting certificate", "Budget preparation experience", "Financial reporting skills", "Direct employment opportunities"],
    reviews: [
      { name_ar: "عمر بوزيد", name_en: "Omar Bouzid", title_ar: "محاسب", title_en: "Accountant", rating: 4, comment_ar: "خبرة ممتازة!", comment_en: "Excellent experience!", timeAgo_ar: "منذ شهر", timeAgo_en: "1 month ago" }
    ],
    rating: 4.5,
    price: 800,
    available_spots: 5,
    max_spots: 8,
    duration_weeks: 8,
  },
  {
    id: "8",
    title_ar: "تربص التسويق الرقمي",
    title_en: "Digital Marketing Internship",
    domain_ar: "التسويق",
    domain_en: "Marketing",
    city_ar: "وهران",
    city_en: "Oran",
    type_ar: "قصير المدة",
    type_en: "Short-term",
    description_ar: "تعلم استراتيجيات التسويق عبر وسائل التواصل الاجتماعي وإدارة الحملات.",
    description_en: "Learn social media marketing strategies and campaign management.",
    company_ar: "وكالة ديجيتال برو",
    company_en: "Digital Pro Agency",
    schedule_ar: "دوام مرن - 4 ساعات يوميًا",
    schedule_en: "Flexible schedule - 4 hours daily",
    requirements_ar: ["معرفة بوسائل التواصل الاجتماعي", "إبداع في المحتوى", "مهارات الكتابة", "أساسيات التصميم"],
    requirements_en: ["Social media knowledge", "Content creativity", "Writing skills", "Design basics"],
    benefits_ar: ["شهادة في التسويق الرقمي", "خبرة في إدارة الحملات", "مهارات تحليل البيانات", "بورتفوليو قوي"],
    benefits_en: ["Digital marketing certificate", "Campaign management experience", "Data analysis skills", "Strong portfolio"],
    reviews: [
      { name_ar: "سارة بن يوسف", name_en: "Sara Ben Youssef", title_ar: "مسوقة رقمية", title_en: "Digital marketer", rating: 5, comment_ar: "تجربة رائعة!", comment_en: "Great experience!", timeAgo_ar: "منذ أسبوعين", timeAgo_en: "2 weeks ago" }
    ],
    rating: 4.7,
    price: 500,
    available_spots: 6,
    max_spots: 10,
    duration_weeks: 4,
  },
  {
    id: "9",
    title_ar: "تربص الطب العام",
    title_en: "General Medicine Internship",
    domain_ar: "الطب",
    domain_en: "Medicine",
    city_ar: "قسنطينة",
    city_en: "Constantine",
    type_ar: "طويل المدة",
    type_en: "Long-term",
    description_ar: "تربص سريري في الطب العام مع إشراف أطباء متخصصين في المستشفى الجامعي.",
    description_en: "Clinical internship in general medicine with specialist supervision at the university hospital.",
    company_ar: "المستشفى الجامعي قسنطينة",
    company_en: "Constantine University Hospital",
    schedule_ar: "دوام كامل - 8 ساعات يوميًا (07:00 - 15:00)",
    schedule_en: "Full-time - 8 hours daily (07:00 - 15:00)",
    requirements_ar: ["طالب طب سنة 5 أو 6", "معرفة بالفحص السريري", "مهارات التواصل مع المرضى", "الالتزام بالمواعيد"],
    requirements_en: ["Medical student 5th or 6th year", "Clinical examination knowledge", "Patient communication skills", "Punctuality"],
    benefits_ar: ["شهادة تربص معتمدة", "خبرة سريرية حقيقية", "إشراف أطباء متخصصين", "تعلم التشخيص والعلاج"],
    benefits_en: ["Certified internship certificate", "Real clinical experience", "Specialist supervision", "Diagnosis and treatment learning"],
    reviews: [
      { name_ar: "ياسين بوعلام", name_en: "Yassine Boualem", title_ar: "طالب طب", title_en: "Medical student", rating: 5, comment_ar: "تجربة لا تنسى في الطب السريري!", comment_en: "Unforgettable clinical medicine experience!", timeAgo_ar: "منذ شهرين", timeAgo_en: "2 months ago" }
    ],
    rating: 4.8,
    price: 1200,
    available_spots: 10,
    max_spots: 15,
    duration_weeks: 24,
  },
  {
    id: "10",
    title_ar: "تربص طب الأسنان",
    title_en: "Dental Medicine Internship",
    domain_ar: "طب الأسنان",
    domain_en: "Dentistry",
    city_ar: "البليدة",
    city_en: "Blida",
    type_ar: "صيفي",
    type_en: "Summer",
    description_ar: "تربص عملي في عيادة طب الأسنان مع تدريب على التقنيات الحديثة.",
    description_en: "Practical internship in dental clinic with modern techniques training.",
    company_ar: "عيادة ابتسامة",
    company_en: "Smile Dental Clinic",
    schedule_ar: "دوام صباحي - 5 ساعات يوميًا",
    schedule_en: "Morning shift - 5 hours daily",
    requirements_ar: ["طالب طب أسنان سنة 4 أو 5", "معرفة بأدوات طب الأسنان", "مهارات يدوية دقيقة", "التعامل اللطيف مع المرضى"],
    requirements_en: ["Dental student 4th or 5th year", "Knowledge of dental tools", "Precise manual skills", "Gentle patient handling"],
    benefits_ar: ["شهادة تدريب معتمدة", "خبرة في الحشو والتنظيف", "تعلم التقويم الأساسي", "إمكانية العمل المستمر"],
    benefits_en: ["Certified training certificate", "Filling and cleaning experience", "Basic orthodontics learning", "Continuous work possibility"],
    reviews: [
      { name_ar: "لينا حداد", name_en: "Lina Haddad", title_ar: "طالبة طب أسنان", title_en: "Dental student", rating: 4, comment_ar: "تربص ممتاز في طب الأسنان!", comment_en: "Excellent dental internship!", timeAgo_ar: "منذ شهر", timeAgo_en: "1 month ago" }
    ],
    rating: 4.5,
    price: 800,
    available_spots: 3,
    max_spots: 5,
    duration_weeks: 8,
  },
  {
    id: "11",
    title_ar: "تربص الهندسة المدنية",
    title_en: "Civil Engineering Internship",
    domain_ar: "الهندسة",
    domain_en: "Engineering",
    city_ar: "الجزائر",
    city_en: "Algiers",
    type_ar: "صيفي",
    type_en: "Summer",
    description_ar: "تربص ميداني في مشاريع البناء والتشييد مع مهندسين خبراء.",
    description_en: "Field internship in construction projects with expert engineers.",
    company_ar: "شركة كوسيدار",
    company_en: "COSIDER Construction",
    schedule_ar: "دوام كامل - 8 ساعات يوميًا",
    schedule_en: "Full-time - 8 hours daily",
    requirements_ar: ["طالب هندسة مدنية سنة 3 أو أكثر", "معرفة بالرسم الهندسي", "القدرة على العمل الميداني", "إتقان AutoCAD"],
    requirements_en: ["Civil engineering student 3rd year+", "Engineering drawing knowledge", "Field work capability", "AutoCAD proficiency"],
    benefits_ar: ["شهادة خبرة معتمدة", "تدريب ميداني حقيقي", "تعلم إدارة المشاريع", "فرص توظيف مباشرة"],
    benefits_en: ["Certified experience certificate", "Real field training", "Project management learning", "Direct employment opportunities"],
    reviews: [
      { name_ar: "كريم بن شيخ", name_en: "Karim Bencheikh", title_ar: "مهندس مدني", title_en: "Civil engineer", rating: 5, comment_ar: "أفضل تربص هندسي!", comment_en: "Best engineering internship!", timeAgo_ar: "منذ 3 أشهر", timeAgo_en: "3 months ago" }
    ],
    rating: 4.9,
    price: 800,
    available_spots: 8,
    max_spots: 12,
    duration_weeks: 8,
  },
  {
    id: "12",
    title_ar: "تربص هندسة الكهرباء",
    title_en: "Electrical Engineering Internship",
    domain_ar: "الهندسة الكهربائية",
    domain_en: "Electrical Engineering",
    city_ar: "سطيف",
    city_en: "Setif",
    type_ar: "قصير المدة",
    type_en: "Short-term",
    description_ar: "تربص في الصيانة الكهربائية وتركيب الأنظمة الصناعية.",
    description_en: "Internship in electrical maintenance and industrial systems installation.",
    company_ar: "سونلغاز سطيف",
    company_en: "Sonelgaz Setif",
    schedule_ar: "دوام صباحي - 6 ساعات يوميًا",
    schedule_en: "Morning shift - 6 hours daily",
    requirements_ar: ["طالب هندسة كهربائية", "معرفة بالدوائر الكهربائية", "احترام قواعد السلامة", "القدرة البدنية"],
    requirements_en: ["Electrical engineering student", "Circuit knowledge", "Safety rules compliance", "Physical capability"],
    benefits_ar: ["شهادة من سونلغاز", "خبرة في الصيانة الصناعية", "تعلم أنظمة الطاقة", "شبكة مهنية قوية"],
    benefits_en: ["Sonelgaz certificate", "Industrial maintenance experience", "Power systems learning", "Strong professional network"],
    reviews: [
      { name_ar: "أمين سعيدي", name_en: "Amine Saidi", title_ar: "مهندس كهرباء", title_en: "Electrical engineer", rating: 4, comment_ar: "تربص مفيد جداً!", comment_en: "Very useful internship!", timeAgo_ar: "منذ شهرين", timeAgo_en: "2 months ago" }
    ],
    rating: 4.6,
    price: 500,
    available_spots: 5,
    max_spots: 8,
    duration_weeks: 4,
  },
  {
    id: "13",
    title_ar: "تربص هندسة البرمجيات",
    title_en: "Software Engineering Internship",
    domain_ar: "البرمجة",
    domain_en: "Software",
    city_ar: "وهران",
    city_en: "Oran",
    type_ar: "طويل المدة",
    type_en: "Long-term",
    description_ar: "تربص في تطوير تطبيقات الويب والموبايل مع فريق تقني محترف.",
    description_en: "Internship in web and mobile app development with a professional tech team.",
    company_ar: "يسر للتكنولوجيا",
    company_en: "Yassir Tech",
    schedule_ar: "دوام مرن - عمل عن بعد ممكن",
    schedule_en: "Flexible schedule - Remote work possible",
    requirements_ar: ["خبرة في JavaScript أو Python", "معرفة بـ Git", "مهارات حل المشكلات", "العمل الجماعي"],
    requirements_en: ["JavaScript or Python experience", "Git knowledge", "Problem-solving skills", "Teamwork"],
    benefits_ar: ["شهادة من شركة رائدة", "خبرة في مشاريع حقيقية", "تعلم Agile و Scrum", "إمكانية التوظيف المباشر"],
    benefits_en: ["Certificate from leading company", "Real project experience", "Agile and Scrum learning", "Direct hiring possibility"],
    reviews: [
      { name_ar: "نور الهدى", name_en: "Nour El Houda", title_ar: "مطورة برمجيات", title_en: "Software developer", rating: 5, comment_ar: "تجربة رائعة في البرمجة!", comment_en: "Great programming experience!", timeAgo_ar: "منذ شهر", timeAgo_en: "1 month ago" }
    ],
    rating: 4.9,
    price: 1200,
    available_spots: 4,
    max_spots: 6,
    duration_weeks: 16,
  },
  {
    id: "14",
    title_ar: "تربص الصحافة التلفزيونية",
    title_en: "TV Journalism Internship",
    domain_ar: "الإعلام",
    domain_en: "Media",
    city_ar: "الجزائر",
    city_en: "Algiers",
    type_ar: "صيفي",
    type_en: "Summer",
    description_ar: "تربص في التحرير والتقديم التلفزيوني مع قناة وطنية.",
    description_en: "Internship in editing and TV presenting with a national channel.",
    company_ar: "التلفزيون الجزائري",
    company_en: "Algerian Television ENTV",
    schedule_ar: "دوام مسائي - 5 ساعات يوميًا",
    schedule_en: "Evening shift - 5 hours daily",
    requirements_ar: ["طالب إعلام أو صحافة", "مهارات التواصل الممتازة", "حضور كاميرا قوي", "إتقان اللغة العربية"],
    requirements_en: ["Media or journalism student", "Excellent communication skills", "Strong camera presence", "Arabic proficiency"],
    benefits_ar: ["شهادة من التلفزيون الوطني", "خبرة في الاستوديو", "تعلم المونتاج", "بناء شبكة إعلامية"],
    benefits_en: ["National TV certificate", "Studio experience", "Editing learning", "Media network building"],
    reviews: [
      { name_ar: "ريم بلقاسم", name_en: "Reem Belkacem", title_ar: "صحفية", title_en: "Journalist", rating: 5, comment_ar: "أفضل تربص إعلامي!", comment_en: "Best media internship!", timeAgo_ar: "منذ شهرين", timeAgo_en: "2 months ago" }
    ],
    rating: 4.7,
    price: 800,
    available_spots: 3,
    max_spots: 5,
    duration_weeks: 8,
  },
  {
    id: "15",
    title_ar: "تربص الصحافة الإلكترونية",
    title_en: "Digital Journalism Internship",
    domain_ar: "الإعلام الرقمي",
    domain_en: "Digital Media",
    city_ar: "تيزي وزو",
    city_en: "Tizi Ouzou",
    type_ar: "قصير المدة",
    type_en: "Short-term",
    description_ar: "تربص في كتابة المحتوى الرقمي وإدارة المواقع الإخبارية.",
    description_en: "Internship in digital content writing and news website management.",
    company_ar: "موقع الخبر",
    company_en: "El Khabar Online",
    schedule_ar: "دوام مرن - عمل عن بعد",
    schedule_en: "Flexible schedule - Remote work",
    requirements_ar: ["مهارات الكتابة السريعة", "معرفة بـ SEO", "إتقان وسائل التواصل", "دقة في التحرير"],
    requirements_en: ["Fast writing skills", "SEO knowledge", "Social media proficiency", "Editing accuracy"],
    benefits_ar: ["شهادة في الصحافة الرقمية", "بورتفوليو من المقالات", "تعلم CMS", "فرص عمل حر"],
    benefits_en: ["Digital journalism certificate", "Article portfolio", "CMS learning", "Freelance opportunities"],
    reviews: [
      { name_ar: "سامي مزياني", name_en: "Sami Meziani", title_ar: "صحفي رقمي", title_en: "Digital journalist", rating: 4, comment_ar: "تربص ممتاز للصحافة الرقمية!", comment_en: "Excellent digital journalism internship!", timeAgo_ar: "منذ أسبوعين", timeAgo_en: "2 weeks ago" }
    ],
    rating: 4.4,
    price: 500,
    available_spots: 6,
    max_spots: 10,
    duration_weeks: 4,
  },
  {
    id: "16",
    title_ar: "تربص الإنتاج الإذاعي",
    title_en: "Radio Production Internship",
    domain_ar: "الإذاعة",
    domain_en: "Radio",
    city_ar: "عنابة",
    city_en: "Annaba",
    type_ar: "صيفي",
    type_en: "Summer",
    description_ar: "تربص في الإنتاج الإذاعي وتقديم البرامج مع راديو محلي.",
    description_en: "Internship in radio production and program presenting with local radio.",
    company_ar: "إذاعة عنابة الجهوية",
    company_en: "Annaba Regional Radio",
    schedule_ar: "دوام صباحي - 4 ساعات يوميًا",
    schedule_en: "Morning shift - 4 hours daily",
    requirements_ar: ["صوت واضح وجذاب", "مهارات التقديم", "إبداع في المحتوى", "القدرة على الارتجال"],
    requirements_en: ["Clear and attractive voice", "Presenting skills", "Content creativity", "Improvisation ability"],
    benefits_ar: ["شهادة في الإنتاج الإذاعي", "تسجيلات صوتية خاصة", "تعلم تقنيات الصوت", "فرص في الراديو"],
    benefits_en: ["Radio production certificate", "Personal voice recordings", "Sound techniques learning", "Radio opportunities"],
    reviews: [
      { name_ar: "فاطمة الزهراء", name_en: "Fatima Zohra", title_ar: "مقدمة برامج", title_en: "Program presenter", rating: 5, comment_ar: "تجربة رائعة في الإذاعة!", comment_en: "Great radio experience!", timeAgo_ar: "منذ شهر", timeAgo_en: "1 month ago" }
    ],
    rating: 4.6,
    price: 800,
    available_spots: 2,
    max_spots: 4,
    duration_weeks: 8,
  },
  {
    id: "17",
    title_ar: "تربص التمريض",
    title_en: "Nursing Internship",
    domain_ar: "التمريض",
    domain_en: "Nursing",
    city_ar: "باتنة",
    city_en: "Batna",
    type_ar: "طويل المدة",
    type_en: "Long-term",
    description_ar: "تربص سريري في التمريض مع إشراف ممرضين خبراء في المستشفى.",
    description_en: "Clinical nursing internship with expert nurse supervision at the hospital.",
    company_ar: "مستشفى باتنة الجامعي",
    company_en: "Batna University Hospital",
    schedule_ar: "دوام بالمناوبة - 8 ساعات",
    schedule_en: "Rotating shifts - 8 hours",
    requirements_ar: ["طالب تمريض سنة 2 أو أكثر", "معرفة بالإسعافات الأولية", "القدرة على العمل تحت الضغط", "التعاطف مع المرضى"],
    requirements_en: ["Nursing student 2nd year+", "First aid knowledge", "Ability to work under pressure", "Patient empathy"],
    benefits_ar: ["شهادة تربص معتمدة", "خبرة في الرعاية الصحية", "تعلم تقنيات التمريض", "فرص توظيف في المستشفيات"],
    benefits_en: ["Certified internship certificate", "Healthcare experience", "Nursing techniques learning", "Hospital employment opportunities"],
    reviews: [
      { name_ar: "مريم عباس", name_en: "Mariam Abbas", title_ar: "ممرضة", title_en: "Nurse", rating: 4, comment_ar: "تربص مفيد جداً في التمريض!", comment_en: "Very useful nursing internship!", timeAgo_ar: "منذ شهرين", timeAgo_en: "2 months ago" }
    ],
    rating: 4.5,
    price: 1200,
    available_spots: 12,
    max_spots: 20,
    duration_weeks: 16,
  },
  {
    id: "18",
    title_ar: "تربص هندسة الميكانيك",
    title_en: "Mechanical Engineering Internship",
    domain_ar: "الهندسة الميكانيكية",
    domain_en: "Mechanical Engineering",
    city_ar: "سيدي بلعباس",
    city_en: "Sidi Bel Abbes",
    type_ar: "صيفي",
    type_en: "Summer",
    description_ar: "تربص في الصيانة الميكانيكية وتشغيل الآلات الصناعية.",
    description_en: "Internship in mechanical maintenance and industrial machinery operation.",
    company_ar: "مصنع سنفيتال",
    company_en: "Cevital Factory",
    schedule_ar: "دوام كامل - 8 ساعات يوميًا",
    schedule_en: "Full-time - 8 hours daily",
    requirements_ar: ["طالب هندسة ميكانيكية", "معرفة بالرسم التقني", "مهارات عملية", "الالتزام بالسلامة"],
    requirements_en: ["Mechanical engineering student", "Technical drawing knowledge", "Practical skills", "Safety commitment"],
    benefits_ar: ["شهادة من شركة صناعية كبرى", "خبرة في المصانع", "تعلم الصيانة الوقائية", "فرص توظيف مباشرة"],
    benefits_en: ["Major industrial company certificate", "Factory experience", "Preventive maintenance learning", "Direct employment opportunities"],
    reviews: [
      { name_ar: "يوسف حمدي", name_en: "Youssef Hamdi", title_ar: "مهندس ميكانيكي", title_en: "Mechanical engineer", rating: 5, comment_ar: "تجربة صناعية ممتازة!", comment_en: "Excellent industrial experience!", timeAgo_ar: "منذ 3 أشهر", timeAgo_en: "3 months ago" }
    ],
    rating: 4.8,
    price: 800,
    available_spots: 6,
    max_spots: 10,
    duration_weeks: 8,
  },
];

export function getDurationText(weeks: number, language: string): string {
  if (language === "ar") {
    if (weeks <= 4) return `${weeks} أسابيع`;
    if (weeks <= 8) return `${Math.round(weeks / 4)} شهر`;
    return `${Math.round(weeks / 4)} أشهر`;
  } else {
    if (weeks <= 4) return `${weeks} weeks`;
    if (weeks <= 8) return `${Math.round(weeks / 4)} month`;
    return `${Math.round(weeks / 4)} months`;
  }
}

export function getOpportunityField(op: OpportunityData, field: string, language: string): string {
  const langSuffix = language === "ar" ? "_ar" : "_en";
  const key = `${field}${langSuffix}` as keyof OpportunityData;
  return op[key] as string;
}

export function getOpportunityArray(op: OpportunityData, field: string, language: string): string[] {
  const langSuffix = language === "ar" ? "_ar" : "_en";
  const key = `${field}${langSuffix}` as keyof OpportunityData;
  return op[key] as string[];
}
