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
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing environment variables');
    }

    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create Supabase client with user's token
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    // Get user from token
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: 'Profile not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get available opportunities
    const { data: opportunities, error: oppError } = await supabase
      .from('opportunities')
      .select('*')
      .eq('is_active', true)
      .gt('available_spots', 0)
      .limit(20);

    if (oppError) {
      console.error('Error fetching opportunities:', oppError);
      throw oppError;
    }

    if (!opportunities || opportunities.length === 0) {
      return new Response(JSON.stringify({ recommendations: [] }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Prepare the prompt for AI
    const userContext = `
المستخدم: ${profile.full_name || 'غير محدد'}
التخصص: ${profile.field_of_study || 'غير محدد'}
المستوى التعليمي: ${profile.education_level || 'غير محدد'}
المدينة: ${profile.city || 'غير محددة'}
المهارات: ${profile.skills?.join(', ') || 'غير محددة'}
المجالات المفضلة: ${profile.preferred_domains?.join(', ') || 'غير محددة'}
المدن المفضلة: ${profile.preferred_cities?.join(', ') || 'غير محددة'}
`;

    const opportunitiesContext = opportunities.map((opp, i) => `
${i + 1}. ${opp.title}
   - المجال: ${opp.domain}
   - المدينة: ${opp.city}
   - النوع: ${opp.type}
   - المتطلبات: ${opp.requirements?.join(', ') || 'غير محددة'}
   - ID: ${opp.id}
`).join('\n');

    const prompt = `أنت مساعد ذكي لمنصة تربص بلس. بناءً على ملف المستخدم التالي وقائمة الفرص المتاحة، حدد أفضل 3 فرص تناسب المستخدم وقيّم نسبة التوافق.

ملف المستخدم:
${userContext}

الفرص المتاحة:
${opportunitiesContext}

قم بإرجاع JSON array فقط بالشكل التالي (بدون أي نص إضافي):
[
  {"opportunity_id": "uuid", "match_score": 0.95, "reason": "سبب التوصية بالعربية"},
  {"opportunity_id": "uuid", "match_score": 0.85, "reason": "سبب التوصية بالعربية"},
  {"opportunity_id": "uuid", "match_score": 0.75, "reason": "سبب التوصية بالعربية"}
]

اختر فقط 3 فرص الأكثر تطابقاً. إذا لم يكن هناك توافق جيد، استخدم نسب توافق منخفضة. القيم بين 0 و 1.`;

    console.log('Calling AI gateway for recommendations...');

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'أنت مساعد ذكي متخصص في التوظيف والتدريب. قم بتحليل الفرص وإرجاع JSON فقط.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('AI gateway error:', aiResponse.status, errorText);
      throw new Error('AI gateway error');
    }

    const aiData = await aiResponse.json();
    const aiContent = aiData.choices?.[0]?.message?.content || '[]';
    
    console.log('AI response:', aiContent);

    // Parse AI response
    let recommendations = [];
    try {
      // Extract JSON from the response (handle markdown code blocks)
      let jsonStr = aiContent;
      if (aiContent.includes('```')) {
        jsonStr = aiContent.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
      }
      recommendations = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      // Return empty recommendations if parsing fails
      recommendations = [];
    }

    // Save recommendations to database
    if (recommendations.length > 0) {
      // Delete old recommendations
      await supabase
        .from('ai_recommendations')
        .delete()
        .eq('user_id', profile.id);

      // Insert new recommendations
      const recommendationsToInsert = recommendations.map((rec: any) => ({
        user_id: profile.id,
        opportunity_id: rec.opportunity_id,
        match_score: rec.match_score,
        reason: rec.reason,
        is_seen: false,
      }));

      await supabase
        .from('ai_recommendations')
        .insert(recommendationsToInsert);
    }

    // Fetch full opportunity data for recommendations
    const enrichedRecommendations = await Promise.all(
      recommendations.map(async (rec: any) => {
        const opp = opportunities.find(o => o.id === rec.opportunity_id);
        return {
          ...rec,
          opportunity: opp ? {
            title: opp.title,
            domain: opp.domain,
            city: opp.city,
            type: opp.type,
          } : null
        };
      })
    );

    return new Response(JSON.stringify({ recommendations: enrichedRecommendations }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error in ai-recommendations function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
