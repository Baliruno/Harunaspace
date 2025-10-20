import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  sent_at: string;
  read_by: any;
}

export function useMessages(conversationId: string | null) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = async () => {
    if (!conversationId || !user) {
      setMessages([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: messagesError } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('sent_at', { ascending: true });

      if (messagesError) throw messagesError;

      setMessages(data || []);

      // Mark messages as read
      const unreadMessages = (data || []).filter(m => {
        const readBy = Array.isArray(m.read_by) ? m.read_by : [];
        return m.sender_id !== user.id && !readBy.some((r: any) => r.user_id === user.id);
      });

      if (unreadMessages.length > 0) {
        await Promise.all(
          unreadMessages.map(msg => {
            const readBy = Array.isArray(msg.read_by) ? msg.read_by : [];
            return supabase
              .from('messages')
              .update({
                read_by: [...readBy, { user_id: user.id, read_at: new Date().toISOString() }]
              })
              .eq('id', msg.id);
          })
        );
      }
    } catch (err: any) {
      console.error("Error fetching messages:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (content: string) => {
    if (!conversationId || !user || !content.trim()) return;

    try {
      const { error: sendError } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content: content.trim(),
          read_by: [{ user_id: user.id, read_at: new Date().toISOString() }]
        });

      if (sendError) throw sendError;
    } catch (err: any) {
      console.error("Error sending message:", err);
      throw err;
    }
  };

  useEffect(() => {
    fetchMessages();

    if (!conversationId) return;

    // Subscribe to new messages in this conversation
    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        () => {
          fetchMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, user]);

  return { messages, loading, error, sendMessage, refetch: fetchMessages };
}
