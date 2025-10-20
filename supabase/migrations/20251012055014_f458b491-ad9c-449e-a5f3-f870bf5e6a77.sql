-- Fix SELECT policy on conversations to work with INSERT...SELECT pattern
DROP POLICY IF EXISTS "Users can view their conversations" ON public.conversations;

CREATE POLICY "Users can view their conversations"
ON public.conversations
FOR SELECT
TO authenticated
USING (is_conversation_participant(auth.uid(), id));