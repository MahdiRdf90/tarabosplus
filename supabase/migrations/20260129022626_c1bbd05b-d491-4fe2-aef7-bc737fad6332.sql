-- Drop the still-problematic policy
DROP POLICY IF EXISTS "Organizations can view their trainees profiles" ON public.profiles;

-- Use a simpler approach: use a database function to avoid recursion
CREATE OR REPLACE FUNCTION public.get_current_user_profile_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT id FROM profiles WHERE user_id = auth.uid() LIMIT 1;
$$;

-- Recreate policy using the function instead of subquery
CREATE POLICY "Organizations can view their trainees profiles" 
ON public.profiles 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1
    FROM bookings b
    JOIN opportunities o ON b.opportunity_id = o.id
    WHERE b.user_id = profiles.user_id 
    AND o.organization_id = public.get_current_user_profile_id()
  )
);