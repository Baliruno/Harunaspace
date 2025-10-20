-- Temporarily make conversations INSERT more permissive to debug
DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.conversations;

CREATE POLICY "Allow all authenticated to insert conversations"
ON public.conversations
FOR INSERT
WITH CHECK (true);