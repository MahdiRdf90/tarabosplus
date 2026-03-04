-- Completely drop the problematic policy that's causing infinite recursion
DROP POLICY IF EXISTS "Organizations can view their trainees profiles" ON public.profiles;

-- Drop the function that was created
DROP FUNCTION IF EXISTS public.get_current_user_profile_id();

-- The other policies (Users can view own profile, Admins can view all, Public profiles viewable) 
-- are sufficient for basic functionality. Organizations viewing trainees can be re-implemented later
-- using a materialized view or separate lookup table approach.