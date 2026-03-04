import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.87.1";
import { Resend } from "npm:resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface EvaluationEmailRequest {
  evaluation_id: string;
  trainee_id: string;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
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

    // Verify user is an organization (only organizations can send evaluation emails)
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('id, role')
      .eq('user_id', userId)
      .single();

    if (!userProfile || userProfile.role !== 'organization') {
      return new Response(JSON.stringify({ error: 'Only organizations can send evaluation emails' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const { evaluation_id, trainee_id }: EvaluationEmailRequest = await req.json();
    
    console.log("Processing evaluation email for:", { evaluation_id, trainee_id, by_user: userId });

    // Verify that the user is the evaluator for this evaluation
    const { data: evaluationCheck } = await supabase
      .from("trainee_evaluations")
      .select("evaluator_id")
      .eq("id", evaluation_id)
      .single();

    if (!evaluationCheck || evaluationCheck.evaluator_id !== userProfile.id) {
      return new Response(JSON.stringify({ error: 'You can only send emails for your own evaluations' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Get evaluation details
    const { data: evaluation, error: evalError } = await supabase
      .from("trainee_evaluations")
      .select(`
        overall_rating,
        punctuality_rating,
        communication_rating,
        technical_skills_rating,
        teamwork_rating,
        initiative_rating,
        strengths,
        would_recommend,
        created_at,
        evaluator:profiles!trainee_evaluations_evaluator_id_fkey(full_name)
      `)
      .eq("id", evaluation_id)
      .single();

    if (evalError || !evaluation) {
      console.error("Error fetching evaluation:", evalError);
      throw new Error("Evaluation not found");
    }

    // Get trainee profile
    const { data: trainee, error: traineeError } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", trainee_id)
      .single();

    if (traineeError || !trainee?.email) {
      console.error("Error fetching trainee:", traineeError);
      throw new Error("Trainee email not found");
    }

    // Calculate average rating
    const ratings = [
      evaluation.overall_rating,
      evaluation.punctuality_rating,
      evaluation.communication_rating,
      evaluation.technical_skills_rating,
      evaluation.teamwork_rating,
      evaluation.initiative_rating,
    ].filter((r) => r !== null) as number[];
    const avgRating = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : "N/A";

    // Generate star rating HTML
    const generateStars = (rating: number) => {
      let stars = "";
      for (let i = 1; i <= 5; i++) {
        stars += i <= rating ? "⭐" : "☆";
      }
      return stars;
    };

    const evaluatorName = (evaluation.evaluator as any)?.full_name || "مؤسسة";
    const dateFormatted = new Date(evaluation.created_at).toLocaleDateString("ar-DZ", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const emailHtml = `
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Segoe UI', Tahoma, sans-serif; line-height: 1.6; margin: 0; padding: 0; background-color: #f5f5f5; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #3b82f6, #1e40af); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .rating-card { background: #f8fafc; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center; }
        .big-rating { font-size: 48px; color: #3b82f6; font-weight: bold; }
        .stars { font-size: 24px; margin: 10px 0; }
        .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
        .detail-item { background: #f1f5f9; padding: 15px; border-radius: 8px; text-align: center; }
        .detail-label { font-size: 12px; color: #64748b; margin-bottom: 5px; }
        .detail-value { font-size: 18px; font-weight: bold; color: #1e293b; }
        .strengths { background: #dcfce7; padding: 15px; border-radius: 8px; margin: 20px 0; }
        .recommendation { text-align: center; padding: 20px; background: ${evaluation.would_recommend ? "#dcfce7" : "#fee2e2"}; border-radius: 8px; margin: 20px 0; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
        .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; background: #f8fafc; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 تقييم جديد!</h1>
          <p>لقد تلقيت تقييماً من ${evaluatorName}</p>
        </div>
        
        <div class="content">
          <p>مرحباً ${trainee.full_name || "عزيزي المتدرب"},</p>
          <p>يسعدنا إبلاغك بأنك تلقيت تقييماً جديداً على أدائك خلال فترة التدريب.</p>
          
          <div class="rating-card">
            <div class="big-rating">${evaluation.overall_rating}/5</div>
            <div class="stars">${generateStars(evaluation.overall_rating)}</div>
            <p>التقييم العام</p>
          </div>
          
          <div class="detail-grid">
            ${evaluation.punctuality_rating ? `<div class="detail-item"><div class="detail-label">الالتزام بالمواعيد</div><div class="detail-value">${generateStars(evaluation.punctuality_rating)}</div></div>` : ""}
            ${evaluation.communication_rating ? `<div class="detail-item"><div class="detail-label">مهارات التواصل</div><div class="detail-value">${generateStars(evaluation.communication_rating)}</div></div>` : ""}
            ${evaluation.technical_skills_rating ? `<div class="detail-item"><div class="detail-label">المهارات التقنية</div><div class="detail-value">${generateStars(evaluation.technical_skills_rating)}</div></div>` : ""}
            ${evaluation.teamwork_rating ? `<div class="detail-item"><div class="detail-label">العمل الجماعي</div><div class="detail-value">${generateStars(evaluation.teamwork_rating)}</div></div>` : ""}
            ${evaluation.initiative_rating ? `<div class="detail-item"><div class="detail-label">روح المبادرة</div><div class="detail-value">${generateStars(evaluation.initiative_rating)}</div></div>` : ""}
          </div>
          
          ${evaluation.strengths ? `<div class="strengths"><strong>نقاط القوة:</strong><br>${evaluation.strengths}</div>` : ""}
          
          <div class="recommendation">
            ${evaluation.would_recommend ? "✅ المؤسسة توصي بتوظيفك مستقبلاً" : "📊 استمر في تطوير مهاراتك"}
          </div>
          
          <p style="text-align: center;">
            <a href="${supabaseUrl.replace('.supabase.co', '.lovable.app')}/dashboard" class="button">
              عرض التفاصيل الكاملة
            </a>
          </p>
        </div>
        
        <div class="footer">
          <p>تاريخ التقييم: ${dateFormatted}</p>
          <p>تربص+ - منصة التربصات الذكية</p>
        </div>
      </div>
    </body>
    </html>
    `;

    console.log("Sending email to:", trainee.email);

    const { error: sendError } = await resend.emails.send({
      from: "تربص+ <noreply@resend.dev>",
      to: [trainee.email],
      subject: `🎉 تقييم جديد - ${evaluation.overall_rating}/5 نجوم`,
      html: emailHtml,
    });

    if (sendError) {
      console.error("Error sending email:", sendError);
      throw sendError;
    }

    console.log("Email sent successfully");

    return new Response(
      JSON.stringify({ success: true, message: "Email sent successfully" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-evaluation-email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
