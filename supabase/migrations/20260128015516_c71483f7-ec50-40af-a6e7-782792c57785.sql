-- Add share fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS share_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false;

-- Create index for share_id
CREATE INDEX IF NOT EXISTS idx_profiles_share_id ON public.profiles(share_id);

-- Function to generate share_id
CREATE OR REPLACE FUNCTION public.generate_profile_share_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_public = true AND NEW.share_id IS NULL THEN
    NEW.share_id := encode(gen_random_bytes(8), 'hex');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Trigger to auto-generate share_id when profile is made public
CREATE TRIGGER generate_profile_share_id_trigger
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.generate_profile_share_id();

-- Function to notify student when they receive a new evaluation
CREATE OR REPLACE FUNCTION public.notify_new_evaluation()
RETURNS TRIGGER AS $$
DECLARE
  v_trainee_profile RECORD;
  v_evaluator_name TEXT;
  v_opportunity_title TEXT;
BEGIN
  -- Get trainee profile info
  SELECT * INTO v_trainee_profile FROM public.profiles WHERE id = NEW.trainee_id;
  
  -- Get evaluator name
  SELECT full_name INTO v_evaluator_name FROM public.profiles WHERE id = NEW.evaluator_id;
  
  -- Get opportunity title from booking
  SELECT o.title INTO v_opportunity_title 
  FROM public.bookings b 
  JOIN public.opportunities o ON b.opportunity_id = o.id 
  WHERE b.id = NEW.booking_id;
  
  -- Create notification for the trainee
  INSERT INTO public.notifications (user_id, title, message, type, link)
  VALUES (
    v_trainee_profile.user_id,
    'تقييم جديد',
    'لقد تلقيت تقييماً جديداً من ' || COALESCE(v_evaluator_name, 'مؤسسة') || ' بخصوص ' || COALESCE(v_opportunity_title, 'تربص') || ' - التقييم العام: ' || NEW.overall_rating || '/5',
    CASE 
      WHEN NEW.overall_rating >= 4 THEN 'success'
      WHEN NEW.overall_rating >= 3 THEN 'info'
      ELSE 'warning'
    END,
    '/dashboard'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for new evaluations
DROP TRIGGER IF EXISTS notify_new_evaluation_trigger ON public.trainee_evaluations;
CREATE TRIGGER notify_new_evaluation_trigger
AFTER INSERT ON public.trainee_evaluations
FOR EACH ROW
EXECUTE FUNCTION public.notify_new_evaluation();

-- RLS policy for public profiles
CREATE POLICY "Public profiles are viewable by anyone"
ON public.profiles
FOR SELECT
USING (is_public = true AND share_id IS NOT NULL);