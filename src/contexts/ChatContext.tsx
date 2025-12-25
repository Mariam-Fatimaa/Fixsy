import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuthContext } from "./AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface Message {
  id: string;
  job_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  message_type: string;
  attachment_url?: string | null;
  read_at?: string | null;
  created_at: string;
  profiles?: {
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

interface ChatContextType {
  messages: Record<string, Message[]>; // keyed by job_id
  loading: boolean;
  sendMessage: (
    jobId: string,
    receiverId: string,
    content: string,
    messageType?: string,
    attachmentUrl?: string
  ) => Promise<boolean>;
  fetchMessages: (jobId: string) => Promise<void>;
  markAsRead: (jobId: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuthContext();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Subscribe to new messages
    const channel = supabase
      .channel("messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `receiver_id=eq.${user.id}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages((prev) => ({
            ...prev,
            [newMessage.job_id]: [
              ...(prev[newMessage.job_id] || []),
              newMessage,
            ],
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const sendMessage = async (
    jobId: string,
    receiverId: string,
    content: string,
    messageType: string = "text",
    attachmentUrl?: string
  ): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to send messages",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { data, error } = await supabase
        .from("messages")
        .insert({
          job_id: jobId,
          sender_id: user.id,
          receiver_id: receiverId,
          content,
          message_type: messageType,
          attachment_url: attachmentUrl || null,
        })
        .select()
        .single();

      if (error) throw error;

      setMessages((prev) => ({
        ...prev,
        [jobId]: [...(prev[jobId] || []), data],
      }));

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
      return false;
    }
  };

  const fetchMessages = async (jobId: string) => {
    if (!user) return;

    setLoading(true);
    try {
      const { data: messagesData, error } = await supabase
        .from("messages")
        .select("*")
        .eq("job_id", jobId)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Fetch profiles for each message
      const messagesWithProfiles = await Promise.all(
        (messagesData || []).map(async (message) => {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("full_name, avatar_url")
            .eq("id", message.sender_id)
            .single();

          return {
            ...message,
            profiles: profileData || null,
          };
        })
      );

      setMessages((prev) => ({
        ...prev,
        [jobId]: messagesWithProfiles,
      }));
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch messages",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (jobId: string) => {
    if (!user) return;

    try {
      await supabase
        .from("messages")
        .update({ read_at: new Date().toISOString() })
        .eq("job_id", jobId)
        .eq("receiver_id", user.id)
        .is("read_at", null);
    } catch (error: any) {
      console.error("Failed to mark messages as read:", error);
    }
  };

  return (
    <ChatContext.Provider
      value={{
        messages,
        loading,
        sendMessage,
        fetchMessages,
        markAsRead,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
};

