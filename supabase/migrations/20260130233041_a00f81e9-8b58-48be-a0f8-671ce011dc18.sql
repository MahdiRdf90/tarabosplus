-- Add unique constraint on user_id for consultants to enable upsert
ALTER TABLE public.consultants ADD CONSTRAINT consultants_user_id_unique UNIQUE (user_id);

-- Create default availability entries for a week (this is optional, as consultants can set their own availability)
-- This makes the availability management more intuitive