-- Add share_id column for public sharing
ALTER TABLE public.resumes
ADD COLUMN share_id TEXT UNIQUE,
ADD COLUMN is_public BOOLEAN DEFAULT false;