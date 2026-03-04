import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

// All 58 wilayas of Algeria
const wilayas = {
  ar: [
    "الكل", "أدرار", "الشلف", "الأغواط", "أم البواقي", "باتنة", "بجاية", "بسكرة", "بشار", "البليدة",
    "البويرة", "تمنراست", "تبسة", "تلمسان", "تيارت", "تيزي وزو", "الجزائر العاصمة", "الجلفة", "جيجل",
    "سطيف", "سعيدة", "سكيكدة", "سيدي بلعباس", "عنابة", "قالمة", "قسنطينة", "المدية", "مستغانم",
    "المسيلة", "معسكر", "ورقلة", "وهران", "البيض", "إليزي", "برج بوعريريج", "بومرداس", "الطارف",
    "تيسمسيلت", "الوادي", "خنشلة", "سوق أهراس", "تيبازة", "ميلة", "عين الدفلى", "النعامة", "عين تموشنت",
    "غرداية", "غليزان", "تيميمون", "برج باجي مختار", "أولاد جلال", "بني عباس", "عين صالح", "عين قزام",
    "تقرت", "جانت", "المغير", "المنيعة"
  ],
  en: [
    "All", "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Bejaia", "Biskra", "Bechar", "Blida",
    "Bouira", "Tamanrasset", "Tebessa", "Tlemcen", "Tiaret", "Tizi Ouzou", "Algiers", "Djelfa", "Jijel",
    "Setif", "Saida", "Skikda", "Sidi Bel Abbes", "Annaba", "Guelma", "Constantine", "Medea", "Mostaganem",
    "M'sila", "Mascara", "Ouargla", "Oran", "El Bayadh", "Illizi", "Bordj Bou Arreridj", "Boumerdes", "El Tarf",
    "Tissemsilt", "El Oued", "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Ain Defla", "Naama", "Ain Temouchent",
    "Ghardaia", "Relizane", "Timimoun", "Bordj Badji Mokhtar", "Ouled Djellal", "Beni Abbes", "In Salah", "In Guezzam",
    "Touggourt", "Djanet", "El Mghair", "El Meniaa"
  ]
};

// Specializations/Domains
const specializations = {
  ar: [
    "الكل", "المحاسبة والمالية", "الصيدلة", "الطب", "التمريض", "الهندسة المعمارية", "هندسة البرمجيات",
    "التسويق الرقمي", "الموارد البشرية", "القانون", "الإعلام والاتصال", "التصميم الجرافيكي",
    "إدارة الأعمال", "الزراعة", "السياحة والفندقة", "التربية والتعليم", "علم النفس",
    "الكيمياء", "الفيزياء", "الأحياء", "الرياضيات", "اللغات الأجنبية", "التاريخ والجغرافيا"
  ],
  en: [
    "All", "Accounting & Finance", "Pharmacy", "Medicine", "Nursing", "Architecture", "Software Engineering",
    "Digital Marketing", "Human Resources", "Law", "Media & Communication", "Graphic Design",
    "Business Administration", "Agriculture", "Tourism & Hospitality", "Education", "Psychology",
    "Chemistry", "Physics", "Biology", "Mathematics", "Foreign Languages", "History & Geography"
  ]
};

const internshipTypes = {
  ar: ["الكل", "قصير المدى", "طويل المدى", "تربص صيفي"],
  en: ["All", "Short-term", "Long-term", "Summer Internship"]
};

export default function SearchBar() {
  const { toast } = useToast();
  const { language } = useLanguage();
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWilaya, setSelectedWilaya] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [selectedType, setSelectedType] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Build query params
    const params = new URLSearchParams();
    if (searchTerm) params.set('search', searchTerm);
    if (selectedWilaya && selectedWilaya !== (language === 'ar' ? 'الكل' : 'All')) {
      params.set('city', selectedWilaya);
    }
    if (selectedSpecialization && selectedSpecialization !== (language === 'ar' ? 'الكل' : 'All')) {
      params.set('domain', selectedSpecialization);
    }
    if (selectedType && selectedType !== (language === 'ar' ? 'الكل' : 'All')) {
      params.set('type', selectedType);
    }
    
    navigate(`/opportunities${params.toString() ? '?' + params.toString() : ''}`);
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-5 bg-card p-4 rounded-xl shadow-elegant border">
      <Input 
        dir={language === 'ar' ? 'rtl' : 'ltr'}
        placeholder={language === 'ar' ? 'ابحث (كلمات مفتاحية)...' : 'Search (keywords)...'}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="md:col-span-1"
      />
      
      <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
        <SelectTrigger>
          <SelectValue placeholder={language === 'ar' ? 'التخصص' : 'Specialization'} />
        </SelectTrigger>
        <SelectContent className="max-h-60">
          {specializations[language].map((spec) => (
            <SelectItem key={spec} value={spec}>{spec}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      <Select value={selectedWilaya} onValueChange={setSelectedWilaya}>
        <SelectTrigger>
          <SelectValue placeholder={language === 'ar' ? 'الولاية' : 'Wilaya'} />
        </SelectTrigger>
        <SelectContent className="max-h-60">
          {wilayas[language].map((wilaya) => (
            <SelectItem key={wilaya} value={wilaya}>{wilaya}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      <Select value={selectedType} onValueChange={setSelectedType}>
        <SelectTrigger>
          <SelectValue placeholder={language === 'ar' ? 'نوع التربص' : 'Type'} />
        </SelectTrigger>
        <SelectContent>
          {internshipTypes[language].map((type) => (
            <SelectItem key={type} value={type}>{type}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      <Button type="submit" variant="hero" className="gap-2">
        <Search className="w-4 h-4" />
        {language === 'ar' ? 'ابحث' : 'Search'}
      </Button>
    </form>
  );
}
