import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { Resend } from "npm:resend@2.0.0";
import { jsPDF } from "npm:jspdf@2.5.1";
import "npm:jspdf-autotable@3.8.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Helper to format date
const formatDate = (date: string | null) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-US');
};

// Column labels for reports
const columnLabels: Record<string, Record<string, string>> = {
  users: {
    name: 'Name', email: 'Email', role: 'Role', city: 'City', 
    points: 'Points', level: 'Level', joined: 'Joined'
  },
  opportunities: {
    title: 'Title', type: 'Type', domain: 'Domain', city: 'City',
    duration: 'Duration', spots: 'Spots', price: 'Price', status: 'Status'
  },
  bookings: {
    trainee: 'Trainee', email: 'Email', opportunity: 'Opportunity',
    field: 'Field', status: 'Status', date: 'Date'
  },
  enrollments: {
    course: 'Course', amount: 'Amount', payment_status: 'Payment Status',
    enrolled_at: 'Enrolled Date', completed_at: 'Completed Date'
  }
};

// Generate HTML table for report
const generateReportHTML = (data: any[], reportType: string, columns: string[]): string => {
  if (data.length === 0) {
    return '<p>No data available for this report.</p>';
  }

  const labels = columnLabels[reportType] || {};
  const activeColumns = columns.length > 0 ? columns : Object.keys(labels);

  let html = `
    <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif;">
      <thead>
        <tr style="background-color: #8B5CF6; color: white;">
          ${activeColumns.map(col => `<th style="padding: 12px; text-align: left; border: 1px solid #ddd;">${labels[col] || col}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
  `;

  data.forEach((row, index) => {
    const bgColor = index % 2 === 0 ? '#f9f9f9' : '#ffffff';
    html += `<tr style="background-color: ${bgColor};">`;
    activeColumns.forEach(col => {
      const value = row[col] ?? '-';
      html += `<td style="padding: 10px; border: 1px solid #ddd;">${value}</td>`;
    });
    html += '</tr>';
  });

  html += '</tbody></table>';
  return html;
};

// Prepare data based on report type
const prepareReportData = (data: any[], reportType: string): any[] => {
  switch (reportType) {
    case 'users':
      return data.map(p => ({
        name: p.full_name || '-',
        email: p.email || '-',
        role: p.role === 'student' ? 'Student' : 'Organization',
        city: p.city || '-',
        points: p.points || 0,
        level: p.level || 1,
        joined: formatDate(p.created_at),
      }));
    case 'opportunities':
      return data.map(o => ({
        title: o.title || '-',
        type: o.type || '-',
        domain: o.domain || '-',
        city: o.city || '-',
        duration: o.duration_weeks ? `${o.duration_weeks} weeks` : '-',
        spots: `${o.available_spots || 0}/${o.max_spots || 0}`,
        price: o.price ? `${o.price} DZD` : '-',
        status: o.is_active ? 'Active' : 'Inactive',
      }));
    case 'bookings':
      return data.map(b => ({
        trainee: b.profile?.full_name || '-',
        email: b.profile?.email || '-',
        opportunity: b.opportunity?.title || '-',
        field: b.profile?.field_of_study || '-',
        status: b.status || 'pending',
        date: formatDate(b.created_at),
      }));
    case 'enrollments':
      return data.map(e => ({
        course: e.course_title || '-',
        amount: `${e.amount?.toLocaleString() || 0} DZD`,
        payment_status: e.payment_status === 'completed' ? 'Completed' : 'Pending',
        enrolled_at: formatDate(e.enrolled_at),
        completed_at: formatDate(e.completed_at),
      }));
    default:
      return data;
  }
};

// Generate PDF report
const generatePDF = (data: any[], reportType: string, columns: string[]): string => {
  const doc = new jsPDF();
  const labels = columnLabels[reportType] || {};
  const activeColumns = columns.length > 0 ? columns : Object.keys(labels);
  
  const reportTypeLabels: Record<string, string> = {
    users: 'Users Report',
    opportunities: 'Opportunities Report',
    bookings: 'Trainees/Bookings Report',
    enrollments: 'Enrollments Report'
  };

  // Title
  doc.setFontSize(20);
  doc.setTextColor(139, 92, 246); // Primary purple color
  doc.text('Taraboss+', 105, 20, { align: 'center' });
  
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text(reportTypeLabels[reportType] || 'Report', 105, 30, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, 38, { align: 'center' });
  doc.text(`Total Records: ${data.length}`, 105, 44, { align: 'center' });

  // Table headers
  const headers = activeColumns.map(col => labels[col] || col);
  
  // Table data
  const tableData = data.map(row => activeColumns.map(col => String(row[col] ?? '-')));

  // Add table using autoTable
  (doc as any).autoTable({
    head: [headers],
    body: tableData,
    startY: 50,
    theme: 'grid',
    headStyles: {
      fillColor: [139, 92, 246],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    styles: {
      fontSize: 8,
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [249, 249, 249],
    },
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount} - Taraboss+ Automated Report`,
      105,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    );
  }

  // Return base64 encoded PDF
  return doc.output('datauristring').split(',')[1];
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('Starting scheduled reports job...');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get all active scheduled exports that are due
    const now = new Date().toISOString();
    const { data: scheduledExports, error: fetchError } = await supabase
      .from('scheduled_exports')
      .select('*')
      .eq('is_active', true)
      .lte('next_send_at', now);

    if (fetchError) {
      console.error('Error fetching scheduled exports:', fetchError);
      throw fetchError;
    }

    console.log(`Found ${scheduledExports?.length || 0} reports to send`);

    const results = [];

    for (const schedule of scheduledExports || []) {
      try {
        console.log(`Processing report: ${schedule.report_type} for ${schedule.email}`);

        // Fetch data based on report type
        let data: any[] = [];
        
        switch (schedule.report_type) {
          case 'users':
            const { data: profiles } = await supabase.from('profiles').select('*');
            data = profiles || [];
            break;
          case 'opportunities':
            const { data: opportunities } = await supabase.from('opportunities').select('*');
            data = opportunities || [];
            break;
          case 'bookings':
            const { data: bookings } = await supabase
              .from('bookings')
              .select('*, profile:profiles(*), opportunity:opportunities(*)');
            data = bookings || [];
            break;
          case 'enrollments':
            const { data: enrollments } = await supabase.from('course_enrollments').select('*');
            data = enrollments || [];
            break;
        }

        // Prepare and generate report
        const preparedData = prepareReportData(data, schedule.report_type);
        const reportHTML = generateReportHTML(preparedData, schedule.report_type, schedule.columns || []);
        
        // Generate PDF attachment
        const pdfBase64 = generatePDF(preparedData, schedule.report_type, schedule.columns || []);

        const reportTypeLabels: Record<string, string> = {
          users: 'Users Report',
          opportunities: 'Opportunities Report',
          bookings: 'Trainees/Bookings Report',
          enrollments: 'Enrollments Report'
        };

        const dateStr = new Date().toISOString().split('T')[0];
        const pdfFilename = `${schedule.report_type}-report-${dateStr}.pdf`;

        // Send email with PDF attachment
        const emailResponse = await resend.emails.send({
          from: 'Taraboss+ <noreply@resend.dev>',
          to: [schedule.email],
          subject: `${reportTypeLabels[schedule.report_type]} - ${new Date().toLocaleDateString()}`,
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <title>${reportTypeLabels[schedule.report_type]}</title>
            </head>
            <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
              <div style="max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <div style="text-align: center; margin-bottom: 30px;">
                  <h1 style="color: #8B5CF6; margin: 0;">Taraboss+</h1>
                  <h2 style="color: #333; margin: 10px 0;">${reportTypeLabels[schedule.report_type]}</h2>
                  <p style="color: #666;">Generated on ${new Date().toLocaleString()}</p>
                </div>
                
                <div style="margin-bottom: 20px;">
                  <p><strong>Total Records:</strong> ${data.length}</p>
                  <p><strong>Frequency:</strong> ${schedule.frequency}</p>
                  <p style="color: #8B5CF6;"><strong>📎 PDF Report Attached</strong></p>
                </div>
                
                <div style="overflow-x: auto;">
                  ${reportHTML}
                </div>
                
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #999;">
                  <p>This is an automated report from Taraboss+ platform.</p>
                  <p>To manage your scheduled reports, visit the admin dashboard.</p>
                </div>
              </div>
            </body>
            </html>
          `,
          attachments: [
            {
              filename: pdfFilename,
              content: pdfBase64,
            }
          ]
        });

        console.log(`Email sent successfully to ${schedule.email}:`, emailResponse);

        // Calculate next send time
        let nextSendAt = new Date();
        switch (schedule.frequency) {
          case 'daily':
            nextSendAt.setDate(nextSendAt.getDate() + 1);
            break;
          case 'weekly':
            nextSendAt.setDate(nextSendAt.getDate() + 7);
            break;
          case 'monthly':
            nextSendAt.setMonth(nextSendAt.getMonth() + 1);
            break;
        }

        // Update the schedule
        await supabase
          .from('scheduled_exports')
          .update({
            last_sent_at: now,
            next_send_at: nextSendAt.toISOString(),
          })
          .eq('id', schedule.id);

        results.push({ id: schedule.id, status: 'success', email: schedule.email });
      } catch (error: any) {
        console.error(`Error processing schedule ${schedule.id}:`, error);
        results.push({ id: schedule.id, status: 'error', error: error.message });
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: results.length,
        results 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error: any) {
    console.error('Error in send-scheduled-reports:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
};

serve(handler);
