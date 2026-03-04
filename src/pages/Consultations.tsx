import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, UserCheck, History } from "lucide-react";
import AIConsultation from "@/components/consultations/AIConsultation";
import ExpertConsultation from "@/components/consultations/ExpertConsultation";
import ConsultationHistory from "@/components/consultations/ConsultationHistory";
import ConsultationsHero from "@/components/consultations/ConsultationsHero";

const Consultations = () => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState("ai");

  const content = {
    ar: {
      aiTab: "استشارة مجانية (AI)",
      expertTab: "استشارة مع خبير",
      historyTab: "سجل الاستشارات",
    },
    en: {
      aiTab: "Free Consultation (AI)",
      expertTab: "Expert Consultation",
      historyTab: "Consultation History",
    },
  };

  const t = content[language];

  return (
    <div className="min-h-screen">
      {/* Hero Section - Same container style as other sections */}
      <section className="container mx-auto pt-6 px-4">
        <ConsultationsHero 
          onAIClick={() => setActiveTab("ai")}
          onExpertClick={() => setActiveTab("expert")}
        />
      </section>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="ai" className="flex items-center gap-2">
              <Bot className="h-4 w-4" />
              <span className="hidden sm:inline">{t.aiTab}</span>
              <span className="sm:hidden">AI</span>
            </TabsTrigger>
            <TabsTrigger value="expert" className="flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              <span className="hidden sm:inline">{t.expertTab}</span>
              <span className="sm:hidden">{language === "ar" ? "خبير" : "Expert"}</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">{t.historyTab}</span>
              <span className="sm:hidden">{language === "ar" ? "السجل" : "History"}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ai">
            <AIConsultation />
          </TabsContent>

          <TabsContent value="expert">
            <ExpertConsultation />
          </TabsContent>

          <TabsContent value="history">
            <ConsultationHistory />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Consultations;
