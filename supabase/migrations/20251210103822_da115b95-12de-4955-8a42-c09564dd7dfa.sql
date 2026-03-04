-- Create enum for user roles
CREATE TYPE public.user_role AS ENUM ('student', 'organization', 'admin');

-- Create enum for booking status
CREATE TYPE public.booking_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'student',
  full_name TEXT,
  email TEXT,
  phone TEXT,
  city TEXT,
  bio TEXT,
  avatar_url TEXT,
  cv_url TEXT,
  education_level TEXT,
  field_of_study TEXT,
  graduation_year INTEGER,
  -- Gamification
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  badges TEXT[] DEFAULT '{}',
  -- AI matching preferences
  preferred_domains TEXT[] DEFAULT '{}',
  preferred_cities TEXT[] DEFAULT '{}',
  skills TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create opportunities table
CREATE TABLE public.opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  domain TEXT NOT NULL,
  city TEXT NOT NULL,
  type TEXT NOT NULL, -- قصير, طويل, صيفي
  duration_weeks INTEGER,
  max_spots INTEGER DEFAULT 10,
  available_spots INTEGER DEFAULT 10,
  price NUMERIC(10,2),
  rating NUMERIC(2,1) DEFAULT 4.5,
  requirements TEXT[] DEFAULT '{}',
  benefits TEXT[] DEFAULT '{}',
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create bookings table
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  status booking_status DEFAULT 'pending',
  booking_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  confirmation_date TIMESTAMP WITH TIME ZONE,
  completion_date TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  payment_status TEXT DEFAULT 'pending',
  points_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, opportunity_id)
);

-- Create reviews table
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user progress tracking table
CREATE TABLE public.user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL, -- 'booking', 'completion', 'review', 'referral', 'login'
  action_description TEXT,
  points_earned INTEGER DEFAULT 0,
  badge_earned TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create AI recommendations table
CREATE TABLE public.ai_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  opportunity_id UUID NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  match_score NUMERIC(3,2) DEFAULT 0.00,
  reason TEXT,
  is_seen BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles
FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Opportunities policies (public read)
CREATE POLICY "Anyone can view active opportunities" ON public.opportunities
FOR SELECT USING (is_active = true);

CREATE POLICY "Organizations can manage their opportunities" ON public.opportunities
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = opportunities.organization_id 
    AND profiles.user_id = auth.uid() 
    AND profiles.role = 'organization'
  )
);

-- Bookings policies
CREATE POLICY "Users can view own bookings" ON public.bookings
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = bookings.user_id 
    AND profiles.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create own bookings" ON public.bookings
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = bookings.user_id 
    AND profiles.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update own bookings" ON public.bookings
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = bookings.user_id 
    AND profiles.user_id = auth.uid()
  )
);

-- Reviews policies
CREATE POLICY "Anyone can view reviews" ON public.reviews
FOR SELECT USING (true);

CREATE POLICY "Users can create own reviews" ON public.reviews
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = reviews.user_id 
    AND profiles.user_id = auth.uid()
  )
);

-- User progress policies
CREATE POLICY "Users can view own progress" ON public.user_progress
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = user_progress.user_id 
    AND profiles.user_id = auth.uid()
  )
);

CREATE POLICY "System can insert progress" ON public.user_progress
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = user_progress.user_id 
    AND profiles.user_id = auth.uid()
  )
);

-- AI recommendations policies
CREATE POLICY "Users can view own recommendations" ON public.ai_recommendations
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = ai_recommendations.user_id 
    AND profiles.user_id = auth.uid()
  )
);

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE((NEW.raw_user_meta_data ->> 'role')::user_role, 'student')
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_opportunities_updated_at
  BEFORE UPDATE ON public.opportunities
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to award points
CREATE OR REPLACE FUNCTION public.award_points(
  p_user_id UUID,
  p_points INTEGER,
  p_action_type TEXT,
  p_description TEXT,
  p_badge TEXT DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_current_points INTEGER;
  v_new_level INTEGER;
BEGIN
  -- Update user points
  UPDATE public.profiles
  SET points = points + p_points
  WHERE id = p_user_id
  RETURNING points INTO v_current_points;
  
  -- Calculate new level (every 100 points = 1 level)
  v_new_level := GREATEST(1, (v_current_points / 100) + 1);
  
  -- Update level if changed
  UPDATE public.profiles
  SET level = v_new_level
  WHERE id = p_user_id AND level < v_new_level;
  
  -- Add badge if provided
  IF p_badge IS NOT NULL THEN
    UPDATE public.profiles
    SET badges = array_append(badges, p_badge)
    WHERE id = p_user_id AND NOT (p_badge = ANY(badges));
  END IF;
  
  -- Log progress
  INSERT INTO public.user_progress (user_id, action_type, action_description, points_earned, badge_earned)
  VALUES (p_user_id, p_action_type, p_description, p_points, p_badge);
END;
$$;

-- Create function to decrease available spots on booking
CREATE OR REPLACE FUNCTION public.handle_booking_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  UPDATE public.opportunities
  SET available_spots = available_spots - 1
  WHERE id = NEW.opportunity_id AND available_spots > 0;
  
  -- Award points for booking
  PERFORM public.award_points(NEW.user_id, 10, 'booking', 'حجز فرصة تربص جديدة', NULL);
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_booking_created
  AFTER INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_booking_insert();