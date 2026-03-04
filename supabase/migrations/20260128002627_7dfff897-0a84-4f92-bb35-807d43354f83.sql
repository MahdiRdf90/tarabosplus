-- Create trainee_evaluations table for company ratings of trainees
CREATE TABLE public.trainee_evaluations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  trainee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  evaluator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Rating categories (1-5 stars)
  overall_rating INTEGER NOT NULL CHECK (overall_rating >= 1 AND overall_rating <= 5),
  punctuality_rating INTEGER CHECK (punctuality_rating >= 1 AND punctuality_rating <= 5),
  communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
  technical_skills_rating INTEGER CHECK (technical_skills_rating >= 1 AND technical_skills_rating <= 5),
  teamwork_rating INTEGER CHECK (teamwork_rating >= 1 AND teamwork_rating <= 5),
  initiative_rating INTEGER CHECK (initiative_rating >= 1 AND initiative_rating <= 5),
  
  -- Comments
  strengths TEXT,
  areas_for_improvement TEXT,
  general_comment TEXT,
  
  -- Recommendation
  would_recommend BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Ensure one evaluation per booking
  UNIQUE(booking_id)
);

-- Enable RLS
ALTER TABLE public.trainee_evaluations ENABLE ROW LEVEL SECURITY;

-- Companies can create evaluations for their trainees
CREATE POLICY "Companies can create evaluations for their trainees"
ON public.trainee_evaluations
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = trainee_evaluations.evaluator_id
    AND profiles.user_id = auth.uid()
    AND profiles.role = 'organization'
  )
);

-- Companies can update their own evaluations
CREATE POLICY "Companies can update their own evaluations"
ON public.trainee_evaluations
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = trainee_evaluations.evaluator_id
    AND profiles.user_id = auth.uid()
  )
);

-- Companies can view their own evaluations
CREATE POLICY "Companies can view their evaluations"
ON public.trainee_evaluations
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = trainee_evaluations.evaluator_id
    AND profiles.user_id = auth.uid()
  )
);

-- Students can view their own evaluations
CREATE POLICY "Students can view their own evaluations"
ON public.trainee_evaluations
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = trainee_evaluations.trainee_id
    AND profiles.user_id = auth.uid()
  )
);

-- Admins can view all evaluations
CREATE POLICY "Admins can view all evaluations"
ON public.trainee_evaluations
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_trainee_evaluations_updated_at
BEFORE UPDATE ON public.trainee_evaluations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();