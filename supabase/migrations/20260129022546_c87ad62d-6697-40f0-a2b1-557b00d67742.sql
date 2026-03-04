-- Drop the problematic policy that causes infinite recursion
DROP POLICY IF EXISTS "Organizations can view their trainees profiles" ON public.profiles;

-- Recreate without self-referencing join (use user_id directly from opportunities table)
CREATE POLICY "Organizations can view their trainees profiles" 
ON public.profiles 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1
    FROM bookings b
    JOIN opportunities o ON b.opportunity_id = o.id
    WHERE b.user_id = profiles.user_id 
    AND o.organization_id = (
      SELECT id FROM profiles p2 WHERE p2.user_id = auth.uid() LIMIT 1
    )
  )
);