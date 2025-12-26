import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import supabase from "@/integrations/supabase/client";
import { useAuthContext } from "@/contexts/AuthContext";

const SupportPage = () => {
  const { user } = useAuthContext();
  const { toast } = useToast();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!subject.trim() || !message.trim()) {
      toast({ title: "Error", description: "Please fill all fields.", variant: "destructive" });
      return;
    }

    if (!user) {
      toast({ title: "Error", description: "You must be logged in to submit a request.", variant: "destructive" });
      return;
    }

    setLoading(true);

    try {
      // Insert into support_requests table
      const { error } = await supabase.from("support_requests").insert([
        {
          user_id: user.id,
          subject,
          message,
          status: "open",
        },
      ]);

      if (error) throw error;

      toast({ title: "Success", description: "Your request has been submitted." });
      setSubject("");
      setMessage("");
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to submit your request.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Optional: get user name from raw_user_meta_data
  const displayName = user?.user_metadata?.full_name || "User";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 sm:px-6 lg:px-10 py-16">
      <div className="max-w-xl w-full bg-card p-8 rounded-2xl shadow-lg">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 text-center">
          Help & Support
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-6 text-center">
          {`Hello ${displayName}, fill out the form below and our team will get back to you.`}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="subject" className="mb-1">Subject</Label>
            <Input
              id="subject"
              placeholder="Enter subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="message" className="mb-1">Message</Label>
            <Textarea
              id="message"
              placeholder="Describe your issue"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl py-4 text-lg font-semibold hover:scale-105 transition-transform duration-200"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Request"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default SupportPage;
