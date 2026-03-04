import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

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

    console.log(`CV analysis requested by user: ${claimsData.claims.sub}`);

    const { cvText, language = 'ar' } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompts = {
      ar: `أنت محلل سيرة ذاتية خبير. قم بتحليل السيرة الذاتية المقدمة واستخرج:
1. المهارات الموجودة
2. نقاط القوة
3. مجالات التحسين
4. توصيات لتحسين السيرة الذاتية
5. الكلمات المفتاحية المهمة
6. نقاط إجمالية من 100

قدم إجاباتك باللغة العربية.`,
      fr: `Vous êtes un analyste expert de CV. Analysez le CV fourni et extrayez:
1. Les compétences présentes
2. Les points forts
3. Les axes d'amélioration
4. Des recommandations pour améliorer le CV
5. Les mots-clés importants
6. Un score global sur 100

Fournissez vos réponses en français.`,
      en: `You are an expert CV analyst. Analyze the provided CV and extract:
1. Skills present
2. Strengths
3. Areas for improvement
4. Recommendations to improve the CV
5. Important keywords
6. An overall score out of 100

Provide your answers in English.`
    };

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompts[language as keyof typeof systemPrompts] || systemPrompts.en },
          { role: "user", content: `Analyze this CV:\n\n${cvText}` }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "analyze_cv",
              description: "Return CV analysis results",
              parameters: {
                type: "object",
                properties: {
                  score: { 
                    type: "number", 
                    description: "Overall CV score from 0 to 100" 
                  },
                  extractedSkills: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "List of skills extracted from the CV"
                  },
                  strengths: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "List of CV strengths (3-5 items)"
                  },
                  improvements: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "List of areas for improvement (3-5 items)"
                  },
                  recommendations: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "List of AI recommendations (3-5 items)"
                  },
                  keywords: { 
                    type: "array", 
                    items: { type: "string" },
                    description: "Important keywords from the CV (5-10 items)"
                  }
                },
                required: ["score", "extractedSkills", "strengths", "improvements", "recommendations", "keywords"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "analyze_cv" } }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    console.log("AI Response:", JSON.stringify(data, null, 2));

    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      throw new Error("No tool call in response");
    }

    const analysisResult = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error in analyze-cv function:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
