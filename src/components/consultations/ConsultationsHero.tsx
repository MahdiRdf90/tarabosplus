import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Bot, UserCheck } from "lucide-react";
import consultationsHeroImage from "@/assets/consultations-hero.png";

interface Props {
  onAIClick: () => void;
  onExpertClick: () => void;
}

const ConsultationsHero = ({ onAIClick, onExpertClick }: Props) => {
  const { language } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0.3]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const content = {
    ar: {
      title: "الاستشارات المهنية",
      subtitle: "احصل على التوجيه المهني المناسب لمسارك — استفد من قوة الذكاء الاصطناعي وخبرة المستشارين المتخصصين",
      aiButton: "استشارة مجانية بالذكاء الاصطناعي",
      expertButton: "حجز استشارة مع خبير"
    },
    en: {
      title: "Career Consultations",
      subtitle: "Get the right career guidance for your path — Benefit from AI power and expert consultants' experience",
      aiButton: "Free AI Consultation",
      expertButton: "Book Expert Consultation"
    }
  };

  const t = content[language];

  return (
    <div 
      ref={containerRef} 
      className="relative overflow-hidden rounded-2xl h-80 md:h-[450px]"
    >
      {/* Parallax Image */}
      <motion.div 
        style={{ y, opacity }}
        className="absolute inset-0 w-full h-[130%]"
      >
        <motion.img
          src={consultationsHeroImage}
          alt={t.title}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={isInView ? { scale: 1, opacity: 1 } : { scale: 1.1, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent" />

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className={`absolute bottom-0 ${language === 'ar' ? 'right-0' : 'left-0'} p-6 md:p-10 max-w-2xl`}
      >
        <h1 className="text-3xl md:text-5xl font-extrabold mb-3 text-foreground drop-shadow-lg">
          {t.title}
        </h1>
        <p className="text-muted-foreground text-base md:text-lg mb-5">
          {t.subtitle}
        </p>
        
        {/* Dual CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            variant="hero"
            size="lg" 
            onClick={onAIClick}
            className="gap-2"
          >
            <Bot className="h-5 w-5" />
            {t.aiButton}
          </Button>
          <Button 
            size="lg" 
            variant="outline"
            onClick={onExpertClick}
            className="gap-2 bg-background/80 backdrop-blur-sm hover:bg-background"
          >
            <UserCheck className="h-5 w-5" />
            {t.expertButton}
          </Button>
        </div>
      </motion.div>

      {/* Decorative Elements */}
      <div className="absolute top-6 right-6 w-24 h-24 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-12 left-12 w-32 h-32 bg-accent/10 rounded-full blur-3xl" />
    </div>
  );
};

export default ConsultationsHero;
