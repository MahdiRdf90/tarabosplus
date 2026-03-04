import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.87.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization header required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if user can ask (24h limit)
    const { data: limitData, error: limitError } = await supabaseClient.rpc(
      "can_ask_free_consultation",
      { p_user_id: user.id }
    );

    if (limitError) {
      console.error("Error checking limit:", limitError);
      return new Response(
        JSON.stringify({ error: "Error checking consultation limit" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!limitData?.can_ask) {
      return new Response(
        JSON.stringify({
          error: "You can only ask one free question every 24 hours",
          remaining_seconds: limitData?.remaining_seconds,
        }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { question, category, language } = await req.json();

    if (!question || !category) {
      return new Response(
        JSON.stringify({ error: "Question and category are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user profile for context
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("full_name, field_of_study, education_level, skills, city")
      .eq("user_id", user.id)
      .single();

    const categoryDescriptions: Record<string, { ar: string; en: string }> = {
      career_guidance: {
        ar: "التوجيه المهني واكتشاف المسار الوظيفي المناسب",
        en: "Career guidance and discovering the right career path",
      },
      specialization: {
        ar: "اختيار التخصص أو المسار الدراسي والمهني",
        en: "Choosing specialization or academic and career path",
      },
      cv_improvement: {
        ar: "تحسين السيرة الذاتية وإبراز المهارات",
        en: "CV improvement and highlighting skills",
      },
      internship_suggestion: {
        ar: "اقتراح فرص تربص أو تكوين مناسبة",
        en: "Suggesting suitable internship or training opportunities",
      },
    };

    const systemPromptAr = `أنت مستشار مهني خبير في منصة "تربص+" المتخصصة في التوجيه المهني للطلاب والخريجين في الجزائر.

مجال هذه الاستشارة: ${categoryDescriptions[category]?.ar || category}

معلومات المستخدم:
- الاسم: ${profile?.full_name || "غير محدد"}
- التخصص: ${profile?.field_of_study || "غير محدد"}
- المستوى التعليمي: ${profile?.education_level || "غير محدد"}
- المهارات: ${profile?.skills?.join(", ") || "غير محددة"}
- المدينة: ${profile?.city || "غير محددة"}

قواعد الرد:
1. أجب باللغة العربية الفصحى فقط
2. قدم نصائح عملية وواقعية تناسب سوق العمل الجزائري
3. كن مختصراً ومباشراً (حد أقصى 300 كلمة)
4. استخدم نقاط مرقمة عند تقديم خطوات
5. شجع المستخدم واذكر إيجابياته
6. اقترح خطوات عملية قابلة للتنفيذ
7. لا تذكر أنك ذكاء اصطناعي`;

    const systemPromptEn = `You are an expert career consultant on the "Taraboss+" platform specialized in career guidance for students and graduates in Algeria.

Consultation area: ${categoryDescriptions[category]?.en || category}

User information:
- Name: ${profile?.full_name || "Not specified"}
- Field of study: ${profile?.field_of_study || "Not specified"}
- Education level: ${profile?.education_level || "Not specified"}
- Skills: ${profile?.skills?.join(", ") || "Not specified"}
- City: ${profile?.city || "Not specified"}

Response rules:
1. Respond in English only
2. Provide practical and realistic advice suitable for the Algerian job market
3. Be concise and direct (max 300 words)
4. Use numbered points when providing steps
5. Encourage the user and mention their positives
6. Suggest actionable and practical steps
7. Don't mention that you are an AI`;

    const systemPrompt = language === "ar" ? systemPromptAr : systemPromptEn;

    console.log("Calling Lovable AI for career consultation...");

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: question },
        ],
        max_tokens: 1000,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI API error:", aiResponse.status, errorText);

      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Service temporarily busy. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: "AI service error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiData = await aiResponse.json();
    const answer = aiData.choices?.[0]?.message?.content || "";

    console.log("AI response received, saving to database...");

    // Save consultation to database
    const { error: insertError } = await supabaseClient.from("ai_consultations").insert({
      user_id: user.id,
      question,
      answer,
      category,
    });

    if (insertError) {
      console.error("Error saving consultation:", insertError);
      // Still return the answer even if saving fails
    }

    return new Response(
      JSON.stringify({ answer, saved: !insertError }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Career AI consultation error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
