import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EnrollmentEmailRequest {
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  transactionId: string;
  amount: number;
  paymentMethod: string;
  enrolledAt: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Authentication check - require valid JWT token
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const userId = claimsData.claims.sub;

    const {
      studentName,
      studentEmail,
      courseTitle,
      transactionId,
      amount,
      paymentMethod,
      enrolledAt
    }: EnrollmentEmailRequest = await req.json();

    // Validate that the user is sending email to themselves (security check)
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('email')
      .eq('user_id', userId)
      .single();

    if (!userProfile || userProfile.email !== studentEmail) {
      console.log(`User ${userId} attempted to send email to ${studentEmail} but their email is ${userProfile?.email}`);
      return new Response(JSON.stringify({ error: 'You can only send enrollment emails to your own email address' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.log(`Sending enrollment email to ${studentEmail} for course: ${courseTitle}`);

    const paymentMethodLabels: Record<string, string> = {
      card: 'بطاقة بنكية / Bank Card',
      ccp: 'حساب بريدي CCP',
      edahabia: 'الذهبية Edahabia',
      points: 'نقاط / Points'
    };

    const emailHtml = `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>تأكيد التسجيل في الدورة</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #8B5CF6 0%, #D946EF 100%); padding: 30px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 28px;">تربص+ Taraboss+</h1>
      <p style="color: rgba(255, 255, 255, 0.9); margin: 10px 0 0 0; font-size: 14px;">منصة التربصات والتدريب المهني</p>
    </div>
    
    <!-- Success Icon -->
    <div style="text-align: center; padding: 30px 0 20px 0;">
      <div style="width: 80px; height: 80px; background-color: #10B981; border-radius: 50%; margin: 0 auto; display: flex; align-items: center; justify-content: center;">
        <span style="color: #ffffff; font-size: 40px;">✓</span>
      </div>
    </div>
    
    <!-- Main Content -->
    <div style="padding: 0 30px 30px 30px;">
      <h2 style="color: #1F2937; text-align: center; margin-bottom: 10px;">تم التسجيل بنجاح!</h2>
      <p style="color: #6B7280; text-align: center; margin-bottom: 30px;">مرحباً ${studentName}، لقد تم تسجيلك بنجاح في الدورة التالية</p>
      
      <!-- Course Info Card -->
      <div style="background-color: #F3F4F6; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
        <h3 style="color: #8B5CF6; margin: 0 0 15px 0; font-size: 18px;">${courseTitle}</h3>
        
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
          <span style="color: #6B7280;">رقم المعاملة:</span>
          <span style="color: #1F2937; font-family: monospace;">${transactionId}</span>
        </div>
        
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
          <span style="color: #6B7280;">المبلغ:</span>
          <span style="color: #1F2937; font-weight: bold;">${amount} دج</span>
        </div>
        
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
          <span style="color: #6B7280;">طريقة الدفع:</span>
          <span style="color: #1F2937;">${paymentMethodLabels[paymentMethod] || paymentMethod}</span>
        </div>
        
        <div style="display: flex; justify-content: space-between;">
          <span style="color: #6B7280;">تاريخ التسجيل:</span>
          <span style="color: #1F2937;">${new Date(enrolledAt).toLocaleDateString('ar-DZ')}</span>
        </div>
      </div>
      
      <!-- Next Steps -->
      <div style="background-color: #EEF2FF; border-right: 4px solid #8B5CF6; border-radius: 4px; padding: 15px; margin-bottom: 20px;">
        <h4 style="color: #4338CA; margin: 0 0 10px 0;">الخطوات التالية:</h4>
        <ul style="color: #6B7280; margin: 0; padding-right: 20px;">
          <li style="margin-bottom: 5px;">ستتلقى رسالة تأكيد إضافية مع تفاصيل الدورة</li>
          <li style="margin-bottom: 5px;">يمكنك متابعة تقدمك من صفحة "دوراتي"</li>
          <li>سيتم إرسال الشهادة بعد إكمال الدورة بنجاح</li>
        </ul>
      </div>
      
      <!-- CTA Button -->
      <div style="text-align: center;">
        <a href="https://taraboss.dz/my-courses" style="display: inline-block; background: linear-gradient(135deg, #8B5CF6 0%, #D946EF 100%); color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 8px; font-weight: bold;">عرض دوراتي</a>
      </div>
    </div>
    
    <!-- Footer -->
    <div style="background-color: #F9FAFB; padding: 20px; text-align: center; border-top: 1px solid #E5E7EB;">
      <p style="color: #6B7280; margin: 0 0 10px 0; font-size: 14px;">شكراً لثقتكم في منصة تربص+</p>
      <p style="color: #9CA3AF; margin: 0; font-size: 12px;">
        <a href="https://taraboss.dz" style="color: #8B5CF6; text-decoration: none;">www.taraboss.dz</a> | 
        <a href="mailto:contact@taraboss.dz" style="color: #8B5CF6; text-decoration: none;">contact@taraboss.dz</a>
      </p>
    </div>
    
  </div>
</body>
</html>
    `;

    const emailResponse = await resend.emails.send({
      from: "Taraboss+ <onboarding@resend.dev>",
      to: [studentEmail],
      subject: `✅ تأكيد التسجيل في دورة: ${courseTitle}`,
      html: emailHtml,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-enrollment-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
