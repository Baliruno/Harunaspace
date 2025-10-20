-- Fix conversations INSERT policy to properly target authenticated users
DROP POLICY IF EXISTS "Allow all authenticated to insert conversations" ON public.conversations;

CREATE POLICY "Authenticated users can create conversations"
ON public.conversations
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);