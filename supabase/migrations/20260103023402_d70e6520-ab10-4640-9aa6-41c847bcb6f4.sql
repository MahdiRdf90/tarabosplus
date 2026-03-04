-- Allow public access to shared resumes
CREATE POLICY "Anyone can view public resumes"
ON public.resumes
FOR SELECT
USING (is_public = true);