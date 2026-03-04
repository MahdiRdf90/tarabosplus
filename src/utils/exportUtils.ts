import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

// Helper to format date
const formatDate = (date: string | null, locale: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString(locale === 'ar' ? 'ar-DZ' : 'en-US');
};

// Export to Excel
export const exportToExcel = (data: any[], filename: string, sheetName: string = 'Sheet1') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

// Export to CSV
export const exportToCSV = (data: any[], filename: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
};

// Export Users Report to PDF
export const exportUsersToPDF = (
  profiles: any[], 
  language: string,
  stats: { totalUsers: number; totalStudents: number; totalOrganizations: number }
) => {
  const doc = new jsPDF();
  const isArabic = language === 'ar';
  
  // Title
  doc.setFontSize(20);
  doc.text(isArabic ? 'Taraboss Plus - Users Report' : 'Taraboss Plus - Users Report', 105, 20, { align: 'center' });
  
  // Date
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 105, 30, { align: 'center' });
  
  // Stats Summary
  doc.setFontSize(14);
  doc.text('Summary Statistics', 20, 45);
  doc.setFontSize(11);
  doc.text(`Total Users: ${stats.totalUsers}`, 20, 55);
  doc.text(`Students: ${stats.totalStudents}`, 20, 62);
  doc.text(`Organizations: ${stats.totalOrganizations}`, 20, 69);
  
  // Table Header
  let yPos = 85;
  doc.setFontSize(10);
  doc.setFillColor(139, 92, 246);
  doc.rect(15, yPos - 5, 180, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.text('Name', 20, yPos);
  doc.text('Email', 60, yPos);
  doc.text('Role', 120, yPos);
  doc.text('Points', 150, yPos);
  doc.text('Level', 175, yPos);
  
  // Table Content
  doc.setTextColor(0, 0, 0);
  yPos += 10;
  
  profiles.slice(0, 30).forEach((profile, index) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    
    const bgColor = index % 2 === 0 ? 245 : 255;
    doc.setFillColor(bgColor, bgColor, bgColor);
    doc.rect(15, yPos - 4, 180, 7, 'F');
    
    doc.text((profile.full_name || '-').substring(0, 20), 20, yPos);
    doc.text((profile.email || '-').substring(0, 30), 60, yPos);
    doc.text(profile.role === 'student' ? 'Student' : 'Organization', 120, yPos);
    doc.text(String(profile.points || 0), 150, yPos);
    doc.text(String(profile.level || 1), 175, yPos);
    
    yPos += 8;
  });
  
  doc.save('users-report.pdf');
};

// Export Opportunities Report to PDF
export const exportOpportunitiesToPDF = (
  opportunities: any[],
  language: string,
  stats: { active: number; total: number }
) => {
  const doc = new jsPDF();
  const isArabic = language === 'ar';
  
  doc.setFontSize(20);
  doc.text('Taraboss Plus - Opportunities Report', 105, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 105, 30, { align: 'center' });
  
  doc.setFontSize(14);
  doc.text('Summary', 20, 45);
  doc.setFontSize(11);
  doc.text(`Total Opportunities: ${stats.total}`, 20, 55);
  doc.text(`Active: ${stats.active}`, 20, 62);
  doc.text(`Inactive: ${stats.total - stats.active}`, 20, 69);
  
  let yPos = 85;
  doc.setFontSize(9);
  doc.setFillColor(139, 92, 246);
  doc.rect(15, yPos - 5, 180, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.text('Title', 20, yPos);
  doc.text('Type', 80, yPos);
  doc.text('Domain', 110, yPos);
  doc.text('City', 145, yPos);
  doc.text('Status', 175, yPos);
  
  doc.setTextColor(0, 0, 0);
  yPos += 10;
  
  opportunities.slice(0, 35).forEach((opp, index) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    
    const bgColor = index % 2 === 0 ? 245 : 255;
    doc.setFillColor(bgColor, bgColor, bgColor);
    doc.rect(15, yPos - 4, 180, 7, 'F');
    
    doc.text((opp.title || '-').substring(0, 30), 20, yPos);
    doc.text(opp.type || '-', 80, yPos);
    doc.text((opp.domain || '-').substring(0, 15), 110, yPos);
    doc.text((opp.city || '-').substring(0, 12), 145, yPos);
    doc.text(opp.is_active ? 'Active' : 'Inactive', 175, yPos);
    
    yPos += 8;
  });
  
  doc.save('opportunities-report.pdf');
};

// Export Bookings Report to PDF
export const exportBookingsToPDF = (
  bookings: any[],
  language: string,
  stats: { pending: number; confirmed: number; completed: number; cancelled: number }
) => {
  const doc = new jsPDF();
  
  doc.setFontSize(20);
  doc.text('Taraboss Plus - Bookings Report', 105, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 105, 30, { align: 'center' });
  
  doc.setFontSize(14);
  doc.text('Booking Statistics', 20, 45);
  doc.setFontSize(11);
  doc.text(`Pending: ${stats.pending}`, 20, 55);
  doc.text(`Confirmed: ${stats.confirmed}`, 20, 62);
  doc.text(`Completed: ${stats.completed}`, 20, 69);
  doc.text(`Cancelled: ${stats.cancelled}`, 20, 76);
  
  let yPos = 92;
  doc.setFontSize(9);
  doc.setFillColor(139, 92, 246);
  doc.rect(15, yPos - 5, 180, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.text('Trainee', 20, yPos);
  doc.text('Course/Internship', 70, yPos);
  doc.text('Status', 140, yPos);
  doc.text('Date', 170, yPos);
  
  doc.setTextColor(0, 0, 0);
  yPos += 10;
  
  bookings.slice(0, 30).forEach((booking, index) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    
    const bgColor = index % 2 === 0 ? 245 : 255;
    doc.setFillColor(bgColor, bgColor, bgColor);
    doc.rect(15, yPos - 4, 180, 7, 'F');
    
    doc.text((booking.profile?.full_name || '-').substring(0, 25), 20, yPos);
    doc.text((booking.opportunity?.title || '-').substring(0, 35), 70, yPos);
    doc.text(booking.status || 'pending', 140, yPos);
    doc.text(formatDate(booking.created_at, 'en'), 170, yPos);
    
    yPos += 8;
  });
  
  doc.save('bookings-report.pdf');
};

// Export Enrollments Report to PDF
export const exportEnrollmentsToPDF = (
  enrollments: any[],
  language: string,
  totalRevenue: number
) => {
  const doc = new jsPDF();
  
  doc.setFontSize(20);
  doc.text('Taraboss Plus - Enrollments Report', 105, 20, { align: 'center' });
  
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 105, 30, { align: 'center' });
  
  doc.setFontSize(14);
  doc.text('Revenue Summary', 20, 45);
  doc.setFontSize(11);
  doc.text(`Total Enrollments: ${enrollments.length}`, 20, 55);
  doc.text(`Total Revenue: ${totalRevenue.toLocaleString()} DZD`, 20, 62);
  doc.text(`Completed Payments: ${enrollments.filter(e => e.payment_status === 'completed').length}`, 20, 69);
  
  let yPos = 85;
  doc.setFontSize(9);
  doc.setFillColor(139, 92, 246);
  doc.rect(15, yPos - 5, 180, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.text('Course', 20, yPos);
  doc.text('Amount', 100, yPos);
  doc.text('Status', 135, yPos);
  doc.text('Date', 170, yPos);
  
  doc.setTextColor(0, 0, 0);
  yPos += 10;
  
  enrollments.slice(0, 35).forEach((enrollment, index) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    
    const bgColor = index % 2 === 0 ? 245 : 255;
    doc.setFillColor(bgColor, bgColor, bgColor);
    doc.rect(15, yPos - 4, 180, 7, 'F');
    
    doc.text((enrollment.course_title || '-').substring(0, 40), 20, yPos);
    doc.text(`${enrollment.amount?.toLocaleString() || 0} DZD`, 100, yPos);
    doc.text(enrollment.payment_status || '-', 135, yPos);
    doc.text(formatDate(enrollment.enrolled_at, 'en'), 170, yPos);
    
    yPos += 8;
  });
  
  doc.save('enrollments-report.pdf');
};

// Prepare data for Excel export with optional column filtering
export const prepareUsersForExcel = (profiles: any[], language: string, selectedColumns?: string[]) => {
  return profiles.map(p => {
    const allData: Record<string, any> = {
      name: { key: 'name', label: language === 'ar' ? 'الاسم' : 'Name', value: p.full_name || '-' },
      email: { key: 'email', label: language === 'ar' ? 'البريد' : 'Email', value: p.email || '-' },
      role: { key: 'role', label: language === 'ar' ? 'الدور' : 'Role', value: p.role === 'student' ? (language === 'ar' ? 'طالب' : 'Student') : (language === 'ar' ? 'مؤسسة' : 'Organization') },
      city: { key: 'city', label: language === 'ar' ? 'المدينة' : 'City', value: p.city || '-' },
      points: { key: 'points', label: language === 'ar' ? 'النقاط' : 'Points', value: p.points || 0 },
      level: { key: 'level', label: language === 'ar' ? 'المستوى' : 'Level', value: p.level || 1 },
      joined: { key: 'joined', label: language === 'ar' ? 'تاريخ التسجيل' : 'Joined', value: formatDate(p.created_at, language) },
    };

    const columns = selectedColumns || Object.keys(allData);
    const result: Record<string, any> = {};
    columns.forEach(col => {
      if (allData[col]) {
        result[allData[col].label] = allData[col].value;
      }
    });
    return result;
  });
};

export const prepareOpportunitiesForExcel = (opportunities: any[], language: string, selectedColumns?: string[]) => {
  return opportunities.map(o => {
    const allData: Record<string, any> = {
      title: { key: 'title', label: language === 'ar' ? 'العنوان' : 'Title', value: o.title || '-' },
      type: { key: 'type', label: language === 'ar' ? 'النوع' : 'Type', value: o.type || '-' },
      domain: { key: 'domain', label: language === 'ar' ? 'المجال' : 'Domain', value: o.domain || '-' },
      city: { key: 'city', label: language === 'ar' ? 'المدينة' : 'City', value: o.city || '-' },
      duration: { key: 'duration', label: language === 'ar' ? 'المدة (أسابيع)' : 'Duration (weeks)', value: o.duration_weeks || '-' },
      spots: { key: 'spots', label: language === 'ar' ? 'المقاعد المتاحة' : 'Available Spots', value: `${o.available_spots || 0}/${o.max_spots || 0}` },
      price: { key: 'price', label: language === 'ar' ? 'السعر' : 'Price', value: o.price ? `${o.price} DZD` : '-' },
      status: { key: 'status', label: language === 'ar' ? 'الحالة' : 'Status', value: o.is_active ? (language === 'ar' ? 'نشط' : 'Active') : (language === 'ar' ? 'معطل' : 'Inactive') },
    };

    const columns = selectedColumns || Object.keys(allData);
    const result: Record<string, any> = {};
    columns.forEach(col => {
      if (allData[col]) {
        result[allData[col].label] = allData[col].value;
      }
    });
    return result;
  });
};

export const prepareBookingsForExcel = (bookings: any[], language: string, selectedColumns?: string[]) => {
  const statusLabels: Record<string, { ar: string; en: string }> = {
    pending: { ar: 'معلق', en: 'Pending' },
    confirmed: { ar: 'مقبول', en: 'Confirmed' },
    completed: { ar: 'منتهٍ', en: 'Completed' },
    cancelled: { ar: 'مرفوض', en: 'Cancelled' },
  };
  
  return bookings.map(b => {
    const allData: Record<string, any> = {
      trainee: { key: 'trainee', label: language === 'ar' ? 'المتدرب' : 'Trainee', value: b.profile?.full_name || '-' },
      email: { key: 'email', label: language === 'ar' ? 'البريد' : 'Email', value: b.profile?.email || '-' },
      opportunity: { key: 'opportunity', label: language === 'ar' ? 'الدورة/التربص' : 'Course/Internship', value: b.opportunity?.title || '-' },
      field: { key: 'field', label: language === 'ar' ? 'التخصص' : 'Field', value: b.profile?.field_of_study || '-' },
      status: { key: 'status', label: language === 'ar' ? 'الحالة' : 'Status', value: statusLabels[b.status || 'pending']?.[language] || b.status },
      date: { key: 'date', label: language === 'ar' ? 'التاريخ' : 'Date', value: formatDate(b.created_at, language) },
    };

    const columns = selectedColumns || Object.keys(allData);
    const result: Record<string, any> = {};
    columns.forEach(col => {
      if (allData[col]) {
        result[allData[col].label] = allData[col].value;
      }
    });
    return result;
  });
};

export const prepareEnrollmentsForExcel = (enrollments: any[], language: string, selectedColumns?: string[]) => {
  return enrollments.map(e => {
    const allData: Record<string, any> = {
      course: { key: 'course', label: language === 'ar' ? 'الدورة' : 'Course', value: e.course_title || '-' },
      amount: { key: 'amount', label: language === 'ar' ? 'المبلغ' : 'Amount', value: `${e.amount?.toLocaleString() || 0} DZD` },
      payment_status: { key: 'payment_status', label: language === 'ar' ? 'حالة الدفع' : 'Payment Status', value: e.payment_status === 'completed' ? (language === 'ar' ? 'مكتمل' : 'Completed') : (language === 'ar' ? 'معلق' : 'Pending') },
      enrolled_at: { key: 'enrolled_at', label: language === 'ar' ? 'تاريخ التسجيل' : 'Enrolled Date', value: formatDate(e.enrolled_at, language) },
      completed_at: { key: 'completed_at', label: language === 'ar' ? 'تاريخ الإتمام' : 'Completed Date', value: formatDate(e.completed_at, language) },
    };

    const columns = selectedColumns || Object.keys(allData);
    const result: Record<string, any> = {};
    columns.forEach(col => {
      if (allData[col]) {
        result[allData[col].label] = allData[col].value;
      }
    });
    return result;
  });
};

// Column definitions for export modal
export const userExportColumns = [
  { key: 'name', label: { ar: 'الاسم', en: 'Name' }, defaultSelected: true },
  { key: 'email', label: { ar: 'البريد', en: 'Email' }, defaultSelected: true },
  { key: 'role', label: { ar: 'الدور', en: 'Role' }, defaultSelected: true },
  { key: 'city', label: { ar: 'المدينة', en: 'City' }, defaultSelected: true },
  { key: 'points', label: { ar: 'النقاط', en: 'Points' }, defaultSelected: true },
  { key: 'level', label: { ar: 'المستوى', en: 'Level' }, defaultSelected: true },
  { key: 'joined', label: { ar: 'تاريخ التسجيل', en: 'Joined' }, defaultSelected: true },
];

export const opportunityExportColumns = [
  { key: 'title', label: { ar: 'العنوان', en: 'Title' }, defaultSelected: true },
  { key: 'type', label: { ar: 'النوع', en: 'Type' }, defaultSelected: true },
  { key: 'domain', label: { ar: 'المجال', en: 'Domain' }, defaultSelected: true },
  { key: 'city', label: { ar: 'المدينة', en: 'City' }, defaultSelected: true },
  { key: 'duration', label: { ar: 'المدة', en: 'Duration' }, defaultSelected: true },
  { key: 'spots', label: { ar: 'المقاعد', en: 'Spots' }, defaultSelected: true },
  { key: 'price', label: { ar: 'السعر', en: 'Price' }, defaultSelected: true },
  { key: 'status', label: { ar: 'الحالة', en: 'Status' }, defaultSelected: true },
];

export const bookingExportColumns = [
  { key: 'trainee', label: { ar: 'المتدرب', en: 'Trainee' }, defaultSelected: true },
  { key: 'email', label: { ar: 'البريد', en: 'Email' }, defaultSelected: true },
  { key: 'opportunity', label: { ar: 'الدورة/التربص', en: 'Course/Internship' }, defaultSelected: true },
  { key: 'field', label: { ar: 'التخصص', en: 'Field' }, defaultSelected: true },
  { key: 'status', label: { ar: 'الحالة', en: 'Status' }, defaultSelected: true },
  { key: 'date', label: { ar: 'التاريخ', en: 'Date' }, defaultSelected: true },
];

export const enrollmentExportColumns = [
  { key: 'course', label: { ar: 'الدورة', en: 'Course' }, defaultSelected: true },
  { key: 'amount', label: { ar: 'المبلغ', en: 'Amount' }, defaultSelected: true },
  { key: 'payment_status', label: { ar: 'حالة الدفع', en: 'Payment Status' }, defaultSelected: true },
  { key: 'enrolled_at', label: { ar: 'تاريخ التسجيل', en: 'Enrolled Date' }, defaultSelected: true },
  { key: 'completed_at', label: { ar: 'تاريخ الإتمام', en: 'Completed Date' }, defaultSelected: true },
];
