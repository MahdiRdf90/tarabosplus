-- Create consultation pricing table for flexible pricing based on duration and session type
CREATE TABLE public.consultation_pricing (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_type TEXT NOT NULL CHECK (session_type IN ('chat', 'voice', 'video')),
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes IN (20, 45, 90)),
  price NUMERIC NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(session_type, duration_minutes)
);

-- Insert default pricing (in DZD)
INSERT INTO public.consultation_pricing (session_type, duration_minutes, price) VALUES
  -- Chat sessions
  ('chat', 20, 1000),
  ('chat', 45, 1400),
  ('chat', 90, 1800),
  -- Voice sessions
  ('voice', 20, 1200),
  ('voice', 45, 1700),
  ('voice', 90, 2200),
  -- Video sessions
  ('video', 20, 1400),
  ('video', 45, 2100),
  ('video', 90, 2800);

-- Add duration_minutes column to paid_consultations
ALTER TABLE public.paid_consultations 
ADD COLUMN IF NOT EXISTS duration_minutes INTEGER DEFAULT 30;

-- Enable RLS on consultation_pricing
ALTER TABLE public.consultation_pricing ENABLE ROW LEVEL SECURITY;

-- Everyone can view active pricing
CREATE POLICY "Anyone can view active pricing"
ON public.consultation_pricing
FOR SELECT
USING (is_active = true);

-- Only admins can manage pricing
CREATE POLICY "Admins can manage pricing"
ON public.consultation_pricing
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create function to notify on consultation booking
CREATE OR REPLACE FUNCTION public.notify_consultation_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_consultant_name TEXT;
  v_consultant_user_id UUID;
  v_user_name TEXT;
BEGIN
  -- Get consultant info
  SELECT full_name, user_id INTO v_consultant_name, v_consultant_user_id
  FROM public.consultants WHERE id = NEW.consultant_id;
  
  -- Get user name
  SELECT full_name INTO v_user_name
  FROM public.profiles WHERE user_id = NEW.user_id;
  
  -- Notify user about confirmed booking
  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (
    NEW.user_id,
    'تم تأكيد حجز الاستشارة',
    'تم حجز جلسة استشارية مع ' || COALESCE(v_consultant_name, 'مستشار') || ' بتاريخ ' || NEW.scheduled_date::TEXT || ' الساعة ' || NEW.scheduled_time::TEXT,
    'success',
    '/consultations'
  );
  
  -- Notify consultant about new booking (if consultant has user_id)
  IF v_consultant_user_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, link)
    VALUES (
      v_consultant_user_id,
      'حجز جلسة جديدة',
      'لديك حجز جديد من ' || COALESCE(v_user_name, 'مستخدم') || ' بتاريخ ' || NEW.scheduled_date::TEXT || ' الساعة ' || NEW.scheduled_time::TEXT,
      'info',
      '/consultant-dashboard'
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for consultation notifications
DROP TRIGGER IF EXISTS on_consultation_booking ON public.paid_consultations;
CREATE TRIGGER on_consultation_booking
  AFTER INSERT ON public.paid_consultations
  FOR EACH ROW
  WHEN (NEW.status = 'confirmed')
  EXECUTE FUNCTION public.notify_consultation_booking();

-- Update trigger for updated_at
CREATE TRIGGER update_consultation_pricing_updated_at
  BEFORE UPDATE ON public.consultation_pricing
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();