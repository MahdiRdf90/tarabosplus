import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AnimatedPlatformName() {
  const { language } = useLanguage();
  const [displayedText, setDisplayedText] = useState("");
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  
  const platformName = language === 'ar' ? 'تربص بلس' : 'Taraboss Plus';
  
  useEffect(() => {
    setDisplayedText("");
    setIsTypingComplete(false);
    
    let currentIndex = 0;
    const typingInterval = setInterval(() => {
      if (currentIndex <= platformName.length) {
        setDisplayedText(platformName.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(typingInterval);
        setIsTypingComplete(true);
      }
    }, 80);
    
    return () => clearInterval(typingInterval);
  }, [platformName]);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="text-center mb-6"
    >
      <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight relative inline-block">
        {/* Glow Effect Background */}
        <span 
          className="absolute inset-0 blur-2xl opacity-50"
          style={{
            background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))',
            WebkitBackgroundClip: 'text',
            filter: 'blur(20px)',
          }}
          aria-hidden="true"
        >
          {displayedText}
        </span>
        
        {/* Main Text with Gradient */}
        <motion.span
          className="relative text-gradient"
          animate={isTypingComplete ? {
            textShadow: [
              '0 0 20px hsl(var(--primary) / 0.5)',
              '0 0 40px hsl(var(--primary) / 0.3)',
              '0 0 20px hsl(var(--primary) / 0.5)',
            ]
          } : {}}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          {displayedText}
        </motion.span>
        
        {/* Typing Cursor */}
        {!isTypingComplete && (
          <motion.span
            className="inline-block w-1 h-12 md:h-14 lg:h-16 bg-primary ml-1"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
        )}
      </h1>
      
      {/* Decorative Glow Orbs */}
      <motion.div
        className="absolute -z-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl"
        style={{ top: '-20%', left: '30%' }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <motion.div
        className="absolute -z-10 w-24 h-24 bg-accent/20 rounded-full blur-3xl"
        style={{ top: '20%', right: '25%' }}
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />
    </motion.div>
  );
}
