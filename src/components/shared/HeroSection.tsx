import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

interface HeroSectionProps {
  image: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  onCtaClick?: () => void;
  height?: "sm" | "md" | "lg";
  overlay?: "light" | "dark" | "gradient";
  children?: React.ReactNode;
}

export default function HeroSection({
  image,
  title,
  subtitle,
  ctaText,
  onCtaClick,
  height = "md",
  overlay = "gradient",
  children
}: HeroSectionProps) {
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

  const heightClasses = {
    sm: "h-64 md:h-80",
    md: "h-80 md:h-[450px]",
    lg: "h-96 md:h-[550px]"
  };

  const overlayClasses = {
    light: "bg-gradient-to-t from-background/90 via-background/30 to-transparent",
    dark: "bg-gradient-to-t from-background via-background/60 to-background/20",
    gradient: "bg-gradient-to-t from-background/95 via-background/40 to-transparent"
  };

  return (
    <div 
      ref={containerRef} 
      className={`relative overflow-hidden rounded-2xl ${heightClasses[height]}`}
    >
      {/* Parallax Image */}
      <motion.div 
        style={{ y, opacity }}
        className="absolute inset-0 w-full h-[130%]"
      >
        <motion.img
          src={image}
          alt={title}
          initial={{ scale: 1.1, opacity: 0 }}
          animate={isInView ? { scale: 1, opacity: 1 } : { scale: 1.1, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Overlay */}
      <div className={`absolute inset-0 ${overlayClasses[overlay]}`} />

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className={`absolute bottom-0 ${language === 'ar' ? 'right-0' : 'left-0'} p-6 md:p-10 max-w-2xl`}
      >
        <h1 className="text-3xl md:text-5xl font-extrabold mb-3 text-foreground drop-shadow-lg">
          {title}
        </h1>
        {subtitle && (
          <p className="text-muted-foreground text-base md:text-lg mb-5">
            {subtitle}
          </p>
        )}
        {ctaText && onCtaClick && (
          <Button variant="hero" size="lg" onClick={onCtaClick}>
            {ctaText}
          </Button>
        )}
        {children}
      </motion.div>

      {/* Decorative Elements */}
      <div className="absolute top-6 right-6 w-24 h-24 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-12 left-12 w-32 h-32 bg-accent/10 rounded-full blur-3xl" />
    </div>
  );
}
