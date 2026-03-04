-- Fix 1: Restrict profile data access - Remove overly permissive policy
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Create a view that excludes sensitive fields for public/authenticated access
CREATE OR REPLACE VIEW public.profiles_public
WITH (security_invoker = on) AS
SELECT 
  id,
  user_id,
  role,
  full_name,
  city,
  bio,
  avatar_url,
  education_level,
  field_of_study,
  badges,
  skills,
  points,
  level,
  is_public,
  share_id,
  created_at,
  updated_at
  -- Excluded: email, phone, cv_url, preferred_domains, preferred_cities, graduation_year
FROM public.profiles;

-- Users can view own full profile (all fields)
CREATE POLICY "Users can view own full profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Organizations can view profiles of students who booked with them
CREATE POLICY "Organizations can view their trainees profiles" 
ON public.profiles 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM bookings b
    INNER JOIN opportunities o ON b.opportunity_id = o.id
    INNER JOIN profiles org_profile ON o.organization_id = org_profile.id
    WHERE b.user_id = profiles.user_id
    AND org_profile.user_id = auth.uid()
  )
);

-- Fix 2: Make CVs bucket private and update policies
UPDATE storage.buckets SET public = false WHERE id = 'cvs';

-- Drop public access policy for CVs
DROP POLICY IF EXISTS "CVs are publicly accessible" ON storage.objects;

-- Add policy for users to read their own CVs
CREATE POLICY "Users can read own CVs"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'cvs' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Organizations/Admins can view CVs of their trainees
CREATE POLICY "Organizations can view trainee CVs"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'cvs' 
  AND (
    -- Admin can view all CVs
    has_role(auth.uid(), 'admin'::app_role)
    OR
    -- Organization can view CVs of trainees who booked with them
    EXISTS (
      SELECT 1 FROM bookings b
      INNER JOIN opportunities o ON b.opportunity_id = o.id
      INNER JOIN profiles org_profile ON o.organization_id = org_profile.id
      WHERE b.user_id::text = (storage.foldername(name))[1]
      AND org_profile.user_id = auth.uid()
    )
  )
);