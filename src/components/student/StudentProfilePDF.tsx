import jsPDF from "jspdf";
import { toast } from "sonner";

interface StudentProfile {
  full_name: string;
  email: string;
  phone: string;
  city: string;
  bio: string;
  education_level: string;
  field_of_study: string;
  graduation_year: number;
  points: number;
  level: number;
  badges: string[];
  skills: string[];
  preferred_domains: string[];
}

interface Booking {
  status: string;
  booking_date: string;
  opportunity: {
    title: string;
    domain: string;
    city: string;
  };
}

interface TraineeEvaluation {
  overall_rating: number;
  would_recommend: boolean;
  created_at: string;
}

interface GenerateProfilePDFParams {
  student: StudentProfile;
  bookings: Booking[];
  evaluations: TraineeEvaluation[];
  language: 'ar' | 'en';
}

export async function generateStudentProfilePDF({
  student,
  bookings,
  evaluations,
  language
}: GenerateProfilePDFParams): Promise<void> {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;
    const margin = 20;
    const lineHeight = 7;

    // Helper function to add text
    const addText = (text: string, x: number, y: number, options?: { fontSize?: number; fontStyle?: string; color?: number[] }) => {
      doc.setFontSize(options?.fontSize || 12);
      if (options?.color) {
        doc.setTextColor(options.color[0], options.color[1], options.color[2]);
      } else {
        doc.setTextColor(0, 0, 0);
      }
      doc.text(text, x, y);
      return y + lineHeight;
    };

    // Helper function to add a section title
    const addSectionTitle = (title: string) => {
      yPos += 5;
      doc.setFillColor(59, 130, 246);
      doc.rect(margin, yPos - 4, pageWidth - margin * 2, 8, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.text(title, margin + 3, yPos + 1);
      doc.setTextColor(0, 0, 0);
      yPos += 10;
      return yPos;
    };

    // Header
    doc.setFillColor(30, 64, 175);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text(student.full_name || (language === 'ar' ? 'الملف الشخصي' : 'Profile'), margin, 25);
    
    doc.setFontSize(10);
    const subtitle = language === 'ar' ? 'السيرة الذاتية المهنية' : 'Professional Resume';
    doc.text(subtitle, margin, 35);

    yPos = 55;

    // Contact Information
    addSectionTitle(language === 'ar' ? 'معلومات الاتصال' : 'Contact Information');
    
    if (student.email) {
      yPos = addText(`${language === 'ar' ? 'البريد الإلكتروني: ' : 'Email: '}${student.email}`, margin, yPos);
    }
    if (student.phone) {
      yPos = addText(`${language === 'ar' ? 'الهاتف: ' : 'Phone: '}${student.phone}`, margin, yPos);
    }
    if (student.city) {
      yPos = addText(`${language === 'ar' ? 'المدينة: ' : 'City: '}${student.city}`, margin, yPos);
    }

    // Education
    yPos += 5;
    addSectionTitle(language === 'ar' ? 'التعليم' : 'Education');
    
    if (student.education_level) {
      const eduLabels: Record<string, Record<string, string>> = {
        ar: { bac: 'بكالوريا', licence: 'ليسانس', master: 'ماستر', doctorat: 'دكتوراه', bts: 'تقني سامي' },
        en: { bac: 'High School', licence: 'Bachelor', master: 'Master', doctorat: 'PhD', bts: 'Technical Diploma' }
      };
      const eduLabel = eduLabels[language][student.education_level] || student.education_level;
      yPos = addText(`${language === 'ar' ? 'المستوى: ' : 'Level: '}${eduLabel}`, margin, yPos);
    }
    if (student.field_of_study) {
      yPos = addText(`${language === 'ar' ? 'التخصص: ' : 'Field: '}${student.field_of_study}`, margin, yPos);
    }
    if (student.graduation_year) {
      yPos = addText(`${language === 'ar' ? 'سنة التخرج: ' : 'Graduation: '}${student.graduation_year}`, margin, yPos);
    }

    // Bio
    if (student.bio) {
      yPos += 5;
      addSectionTitle(language === 'ar' ? 'نبذة شخصية' : 'About');
      const bioLines = doc.splitTextToSize(student.bio, pageWidth - margin * 2);
      bioLines.forEach((line: string) => {
        yPos = addText(line, margin, yPos, { fontSize: 10 });
      });
    }

    // Skills
    if (student.skills && student.skills.length > 0) {
      yPos += 5;
      addSectionTitle(language === 'ar' ? 'المهارات' : 'Skills');
      const skillsText = student.skills.join(' • ');
      const skillLines = doc.splitTextToSize(skillsText, pageWidth - margin * 2);
      skillLines.forEach((line: string) => {
        yPos = addText(line, margin, yPos, { fontSize: 10 });
      });
    }

    // Check if we need a new page
    if (yPos > 230) {
      doc.addPage();
      yPos = 20;
    }

    // Experience (from bookings)
    const completedBookings = bookings.filter(b => b.status === 'completed');
    if (completedBookings.length > 0) {
      yPos += 5;
      addSectionTitle(language === 'ar' ? 'الخبرة العملية' : 'Work Experience');
      
      completedBookings.slice(0, 5).forEach((booking) => {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }
        
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        yPos = addText(`• ${booking.opportunity?.title || 'Internship'}`, margin, yPos, { fontSize: 11 });
        
        doc.setTextColor(100, 100, 100);
        yPos = addText(`  ${booking.opportunity?.domain || ''} - ${booking.opportunity?.city || ''}`, margin + 5, yPos, { fontSize: 9 });
        
        const date = new Date(booking.booking_date).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US', { 
          year: 'numeric', 
          month: 'long' 
        });
        yPos = addText(`  ${date}`, margin + 5, yPos, { fontSize: 9 });
        yPos += 3;
      });
    }

    // Performance Summary
    if (evaluations.length > 0) {
      if (yPos > 230) {
        doc.addPage();
        yPos = 20;
      }
      
      yPos += 5;
      addSectionTitle(language === 'ar' ? 'ملخص الأداء' : 'Performance Summary');
      
      const avgRating = evaluations.reduce((sum, e) => sum + e.overall_rating, 0) / evaluations.length;
      const recommendRate = (evaluations.filter(e => e.would_recommend).length / evaluations.length) * 100;
      
      yPos = addText(
        `${language === 'ar' ? 'متوسط التقييم: ' : 'Average Rating: '}${avgRating.toFixed(1)}/5 ⭐`,
        margin, yPos
      );
      yPos = addText(
        `${language === 'ar' ? 'معدل التوصية: ' : 'Recommendation Rate: '}${recommendRate.toFixed(0)}%`,
        margin, yPos
      );
      yPos = addText(
        `${language === 'ar' ? 'عدد التقييمات: ' : 'Total Evaluations: '}${evaluations.length}`,
        margin, yPos
      );
    }

    // Achievements
    if (student.badges && student.badges.length > 0) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 20;
      }
      
      yPos += 5;
      addSectionTitle(language === 'ar' ? 'الإنجازات' : 'Achievements');
      
      yPos = addText(
        `${language === 'ar' ? 'النقاط: ' : 'Points: '}${student.points || 0} | ${language === 'ar' ? 'المستوى: ' : 'Level: '}${student.level || 1}`,
        margin, yPos
      );
      
      const badgesText = student.badges.map(b => `🏆 ${b}`).join('  ');
      const badgeLines = doc.splitTextToSize(badgesText, pageWidth - margin * 2);
      badgeLines.forEach((line: string) => {
        yPos = addText(line, margin, yPos, { fontSize: 10 });
      });
    }

    // Footer
    const footerY = doc.internal.pageSize.getHeight() - 15;
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    const footerText = language === 'ar' 
      ? `تم إنشاء هذا المستند بواسطة تربص بلس | ${new Date().toLocaleDateString('ar-DZ')}`
      : `Generated by Taraboss Plus | ${new Date().toLocaleDateString('en-US')}`;
    doc.text(footerText, pageWidth / 2, footerY, { align: 'center' });

    // Save the PDF
    const fileName = `${student.full_name || 'student'}_resume.pdf`.replace(/\s+/g, '_');
    doc.save(fileName);

    toast.success(language === 'ar' ? 'تم تحميل السيرة الذاتية بنجاح' : 'Resume downloaded successfully');
  } catch (error) {
    console.error('Error generating PDF:', error);
    toast.error(language === 'ar' ? 'حدث خطأ في إنشاء الملف' : 'Error generating PDF');
  }
}
