-- Make email optional in profiles table
ALTER TABLE public.profiles 
ALTER COLUMN email DROP NOT NULL;