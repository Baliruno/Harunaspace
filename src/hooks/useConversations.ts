import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface ConversationParticipant {
  id: string;
  user_id: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
    email: string;
  };
}

export interface Conversation {
  id: string;
  created_at: string;
  updated_at: string;
  participants: ConversationParticipant[];
  lastMessage?: {
    content: string;
    sent_at: string;
    sender_id: string;
  };
  unreadCount: number;
}

export function useConversations() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Get all conversations the user is part of
      const { data: participantData, error: participantError } = await supabase
        .from('conversation_participants')
        .select(`
          conversation_id,
          conversations (
            id,
            created_at,
            updated_at
          )
        `)
        .eq('user_id', user.id);

      if (participantError) throw participantError;

      const conversationIds = participantData?.map(p => p.conversation_id) || [];

      if (conversationIds.length === 0) {
        setConversations([]);
        setLoading(false);
        return;
      }

      // Get all participants for these conversations
      const { data: allParticipants, error: allParticipantsError } = await supabase
        .from('conversation_participants')
        .select('id, conversation_id, user_id')
        .in('conversation_id', conversationIds);

      if (allParticipantsError) throw allParticipantsError;

      // Get profile info for all participants
      const userIds = [...new Set(allParticipants?.map(p => p.user_id) || [])];
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, email')
        .in('id', userIds);

      if (profilesError) throw profilesError;

      // Create a map of user_id to profile
      const profileMap = new Map();
      profilesData?.forEach(profile => {
        profileMap.set(profile.id, profile);
      });

      // Attach profiles to participants
      const participantsWithProfiles = allParticipants?.map(p => ({
        ...p,
        profiles: profileMap.get(p.user_id)
      }));

      // Get last message for each conversation
      const { data: messages, error: messagesError } = await supabase
        .from('messages')
        .select('conversation_id, content, sent_at, sender_id, read_by')
        .in('conversation_id', conversationIds)
        .order('sent_at', { ascending: false });

      if (messagesError) throw messagesError;

      // Build conversations with participants and last message
      const conversationsWithData = conversationIds.map(convId => {
        const convParticipants = participantsWithProfiles?.filter(p => p.conversation_id === convId) || [];
        const convMessages = messages?.filter(m => m.conversation_id === convId) || [];
        const lastMsg = convMessages[0];
        
        // Count unread messages
        const unreadCount = convMessages.filter(m => {
          const readBy = (m.read_by as any) || [];
          const readByArray = Array.isArray(readBy) ? readBy : [];
          return m.sender_id !== user.id && !readByArray.some((r: any) => r.user_id === user.id);
        }).length;

        const convData = participantData?.find(p => p.conversation_id === convId)?.conversations as any;

        return {
          id: convId,
          created_at: convData?.created_at || '',
          updated_at: convData?.updated_at || '',
          participants: convParticipants,
          lastMessage: lastMsg ? {
            content: lastMsg.content,
            sent_at: lastMsg.sent_at,
            sender_id: lastMsg.sender_id
          } : undefined,
          unreadCount
        };
      });

      // Sort by last message time
      conversationsWithData.sort((a, b) => {
        const aTime = a.lastMessage?.sent_at || a.created_at;
        const bTime = b.lastMessage?.sent_at || b.created_at;
        return new Date(bTime).getTime() - new Date(aTime).getTime();
      });

      setConversations(conversationsWithData);
    } catch (err: any) {
      console.error("Error fetching conversations:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();

    // Subscribe to new messages
    const messagesChannel = supabase
      .channel('messages-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages'
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    // Subscribe to new conversations
    const conversationsChannel = supabase
      .channel('conversations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversation_participants'
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(conversationsChannel);
    };
  }, [user]);

  return { conversations, loading, error, refetch: fetchConversations };
}
