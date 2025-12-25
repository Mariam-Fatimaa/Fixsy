import { supabase } from "./supabase/client";

export interface MessagePayload {
  job_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  message_type?: string;
  attachment_url?: string;
}

/**
 * Send a message via Supabase
 */
export const sendMessage = async (payload: MessagePayload) => {
  const { data, error } = await supabase
    .from("messages")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Subscribe to real-time message updates for a specific job
 */
export const subscribeToMessages = (
  jobId: string,
  callback: (message: any) => void
) => {
  const channel = supabase
    .channel(`messages:${jobId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `job_id=eq.${jobId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};

/**
 * Fetch all messages for a job
 */
export const fetchMessages = async (jobId: string, userId: string) => {
  const { data, error } = await supabase
    .from("messages")
    .select(
      `
      *,
      profiles:profiles!messages_sender_id_fkey (
        full_name,
        avatar_url
      )
    `
    )
    .eq("job_id", jobId)
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
};

/**
 * Mark messages as read
 */
export const markMessagesAsRead = async (jobId: string, userId: string) => {
  const { error } = await supabase
    .from("messages")
    .update({ read_at: new Date().toISOString() })
    .eq("job_id", jobId)
    .eq("receiver_id", userId)
    .is("read_at", null);

  if (error) throw error;
};

