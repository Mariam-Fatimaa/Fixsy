import { useEffect, useState, useRef } from "react";
import { useChatContext } from "@/contexts/ChatContext";
import { useAuthContext } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Send, Image as ImageIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ChatWindowProps {
  jobId: string;
  receiverId: string;
  onClose: () => void;
}

const ChatWindow = ({ jobId, receiverId, onClose }: ChatWindowProps) => {
  const { user } = useAuthContext();
  const { messages, sendMessage, fetchMessages, markAsRead } = useChatContext();
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const jobMessages = messages[jobId] || [];

  // Fetch messages when chat opens
  useEffect(() => {
    fetchMessages(jobId);
    markAsRead(jobId);
  }, [jobId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [jobMessages]);

  const handleSend = async () => {
    if (!messageText.trim() || sending) return;
    setSending(true);
    const success = await sendMessage(jobId, receiverId, messageText.trim());
    setSending(false);
    if (success) setMessageText("");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `chat/${jobId}/${fileName}`;

      const { error } = await supabase.storage.from("job-images").upload(filePath, file);
      if (error) throw error;

      const {
        data: { publicUrl },
      } = supabase.storage.from("job-images").getPublicUrl(filePath);

      setSending(true);
      await sendMessage(jobId, receiverId, file.name, "image", publicUrl);
      setSending(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex flex-col h-full border-l border-gray-200 bg-white shadow-lg">
      {/* Header */}
      <div className="flex justify-between items-center px-4 py-3 border-b">
        <h3 className="text-lg font-semibold">Chat</h3>
        <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {jobMessages.map((message) => {
          const isOwn = message.sender_id === user?.id;
          return (
            <div key={message.id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-2.5 leading-relaxed ${
                  isOwn ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-900"
                }`}
              >
                {message.message_type === "image" && message.attachment_url && (
                  <img
                    src={message.attachment_url}
                    alt="Chat attachment"
                    className="max-w-full rounded-lg mb-2 mt-1"
                  />
                )}
                <p className="text-sm">{message.content}</p>
                <p className="text-[11px] mt-1 text-right opacity-70">
                  {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t flex items-center gap-2">
        <input
          type="file"
          id="chat-image-upload"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
        <label htmlFor="chat-image-upload">
          <Button variant="outline" size="icon">
            <ImageIcon className="w-4 h-4" />
          </Button>
        </label>

        <Input
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Type a message..."
          disabled={sending}
          className="flex-1 h-10"
        />

        <Button
          onClick={handleSend}
          disabled={sending || !messageText.trim()}
          className="h-10 px-4 bg-blue-600 text-white hover:bg-blue-700"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default ChatWindow;
