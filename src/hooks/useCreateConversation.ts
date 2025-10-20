import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useCreateConversation() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getOrCreateConversation = async (otherUserId: string): Promise<string | null> => {
    if (!user) return null;

    try {
      setLoading(true);
      setError(null);

      // Check if conversation already exists between these two users
      const { data: existingParticipants, error: participantsError } = await supabase
        .from('conversation_participants')
        .select('conversation_id')
        .eq('user_id', user.id);

      if (participantsError) throw participantsError;

      // For each conversation the current user is in, check if the other user is also in it
      if (existingParticipants && existingParticipants.length > 0) {
        for (const participant of existingParticipants) {
          const { data: otherUserParticipant, error: otherError } = await supabase
            .from('conversation_participants')
            .select('conversation_id')
            .eq('conversation_id', participant.conversation_id)
            .eq('user_id', otherUserId)
            .single();

          if (!otherError && otherUserParticipant) {
            // Found existing conversation
            return participant.conversation_id;
          }
        }
      }

      // No existing conversation, create a new one
      const { data: newConversation, error: conversationError } = await supabase
        .from('conversations')
        .insert({})
        .select('id')
        .single();

      if (conversationError) throw conversationError;
      if (!newConversation) throw new Error('Failed to create conversation');

      // Add both users as participants
      const { error: participant1Error } = await supabase
        .from('conversation_participants')
        .insert({
          conversation_id: newConversation.id,
          user_id: user.id
        });

      if (participant1Error) throw participant1Error;

      const { error: participant2Error } = await supabase
        .from('conversation_participants')
        .insert({
          conversation_id: newConversation.id,
          user_id: otherUserId
        });

      if (participant2Error) throw participant2Error;

      return newConversation.id;
    } catch (err: any) {
      console.error("Error creating conversation:", err);
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { getOrCreateConversation, loading, error };
}
