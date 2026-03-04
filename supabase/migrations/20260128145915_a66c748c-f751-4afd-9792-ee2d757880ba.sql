-- Create consultants table for career experts (user_id nullable for demo)
CREATE TABLE public.consultants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  full_name_ar TEXT,
  specialization TEXT NOT NULL,
  specialization_ar TEXT,
  years_of_experience INTEGER NOT NULL DEFAULT 1,
  session_duration_minutes INTEGER NOT NULL DEFAULT 30,
  session_price NUMERIC NOT NULL DEFAULT 0,
  rating NUMERIC DEFAULT 5.0,
  total_reviews INTEGER DEFAULT 0,
  bio TEXT,
  bio_ar TEXT,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  session_types TEXT[] DEFAULT ARRAY['chat']::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create consultant availability table
CREATE TABLE public.consultant_availability (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  consultant_id UUID NOT NULL REFERENCES public.consultants(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create AI consultations table (free consultations)
CREATE TABLE public.ai_consultations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT,
  category TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create paid consultations table
CREATE TABLE public.paid_consultations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  consultant_id UUID NOT NULL REFERENCES public.consultants(id) ON DELETE CASCADE,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  session_type TEXT NOT NULL DEFAULT 'chat',
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT,
  amount NUMERIC NOT NULL,
  consultant_notes TEXT,
  user_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.consultants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultant_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paid_consultations ENABLE ROW LEVEL SECURITY;

-- Consultants policies
CREATE POLICY "Anyone can view active consultants" ON public.consultants
  FOR SELECT USING (is_active = true);

CREATE POLICY "Consultants can update own profile" ON public.consultants
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all consultants" ON public.consultants
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Consultant availability policies
CREATE POLICY "Anyone can view availability" ON public.consultant_availability
  FOR SELECT USING (true);

CREATE POLICY "Consultants can manage own availability" ON public.consultant_availability
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.consultants 
    WHERE consultants.id = consultant_availability.consultant_id 
    AND consultants.user_id = auth.uid()
  ));

-- AI consultations policies
CREATE POLICY "Users can view own AI consultations" ON public.ai_consultations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own AI consultations" ON public.ai_consultations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Paid consultations policies
CREATE POLICY "Users can view own paid consultations" ON public.paid_consultations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own paid consultations" ON public.paid_consultations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own paid consultations" ON public.paid_consultations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Consultants can view their consultations" ON public.paid_consultations
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.consultants 
    WHERE consultants.id = paid_consultations.consultant_id 
    AND consultants.user_id = auth.uid()
  ));

CREATE POLICY "Consultants can update their consultations" ON public.paid_consultations
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.consultants 
    WHERE consultants.id = paid_consultations.consultant_id 
    AND consultants.user_id = auth.uid()
  ));

CREATE POLICY "Admins can view all paid consultations" ON public.paid_consultations
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can view all AI consultations" ON public.ai_consultations
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- Create function to check if user can ask free AI question (24h limit)
CREATE OR REPLACE FUNCTION public.can_ask_free_consultation(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  last_consultation TIMESTAMP WITH TIME ZONE;
  next_available TIMESTAMP WITH TIME ZONE;
  can_ask BOOLEAN;
  remaining_seconds INTEGER;
BEGIN
  SELECT created_at INTO last_consultation
  FROM public.ai_consultations
  WHERE user_id = p_user_id
  ORDER BY created_at DESC
  LIMIT 1;

  IF last_consultation IS NULL THEN
    RETURN jsonb_build_object('can_ask', true, 'remaining_seconds', 0, 'next_available', NULL);
  END IF;

  next_available := last_consultation + INTERVAL '24 hours';
  can_ask := now() >= next_available;
  
  IF can_ask THEN
    remaining_seconds := 0;
  ELSE
    remaining_seconds := EXTRACT(EPOCH FROM (next_available - now()))::INTEGER;
  END IF;

  RETURN jsonb_build_object(
    'can_ask', can_ask,
    'remaining_seconds', remaining_seconds,
    'next_available', next_available
  );
END;
$$;

-- Insert sample consultants data
INSERT INTO public.consultants (full_name, full_name_ar, specialization, specialization_ar, years_of_experience, session_duration_minutes, session_price, rating, bio, bio_ar, session_types)
VALUES 
  ('Dr. Ahmed Benali', 'د. أحمد بن علي', 'Career Development', 'التطوير المهني', 12, 45, 3500, 4.9, 'Expert in career development and professional guidance with over 12 years of experience helping graduates find their path.', 'خبير في التطوير المهني والتوجيه الاحترافي مع أكثر من 12 عامًا من الخبرة في مساعدة الخريجين.', ARRAY['chat', 'voice', 'video']),
  ('Sarah Mansouri', 'سارة منصوري', 'CV & Interview Coaching', 'تدريب السيرة الذاتية والمقابلات', 8, 30, 2500, 4.8, 'Specialized in CV optimization and interview preparation for tech and business sectors.', 'متخصصة في تحسين السيرة الذاتية والتحضير للمقابلات في قطاعي التقنية والأعمال.', ARRAY['chat', 'video']),
  ('Karim Hadj', 'كريم حاج', 'Internship Guidance', 'توجيه التربصات', 6, 30, 2000, 4.7, 'Helping students find and secure the best internship opportunities aligned with their career goals.', 'مساعدة الطلاب في العثور على أفضل فرص التربص المتوافقة مع أهدافهم المهنية.', ARRAY['chat', 'voice']),
  ('Amina Zerhouni', 'أمينة زرهوني', 'Tech Career Paths', 'المسارات المهنية التقنية', 10, 60, 4000, 4.9, 'Former tech recruiter now helping graduates navigate the IT job market successfully.', 'موظفة توظيف تقنية سابقة تساعد الآن الخريجين في التنقل بنجاح في سوق العمل التقني.', ARRAY['chat', 'voice', 'video']);