-- Add RLS policies for admins to manage opportunities
CREATE POLICY "Admins can manage all opportunities"
ON public.opportunities
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Add RLS policies for admins to manage bookings
CREATE POLICY "Admins can view all bookings"
ON public.bookings
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all bookings"
ON public.bookings
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

-- Add RLS policies for admins to view all enrollments
CREATE POLICY "Admins can view all enrollments"
ON public.course_enrollments
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Add RLS policies for admins to manage all enrollments
CREATE POLICY "Admins can update all enrollments"
ON public.course_enrollments
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));