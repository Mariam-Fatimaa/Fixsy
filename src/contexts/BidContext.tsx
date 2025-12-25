import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuthContext } from "./AuthContext";
import { useToast } from "@/hooks/use-toast";

export type BidStatus = "pending" | "accepted" | "rejected";

export interface Bid {
  id: string;
  job_id: string;
  worker_id: string;
  bid_amount: number;
  estimated_time?: string | null;
  message?: string | null;
  status: BidStatus;
  created_at: string;
  updated_at: string;
  profiles?: {
    full_name: string | null;
    avatar_url: string | null;
    phone?: string | null;
    average_rating?: number | null;
    total_reviews?: number | null;
  } | null;
}

interface BidContextType {
  bids: Bid[];
  loading: boolean;
  submitBid: (jobId: string, bidAmount: number, estimatedTime?: string, message?: string) => Promise<boolean>;
  acceptBid: (bidId: string) => Promise<boolean>;
  rejectBid: (bidId: string) => Promise<boolean>;
  fetchBidsForJob: (jobId: string) => Promise<void>;
  fetchBidsForWorker: () => Promise<void>;
}

const BidContext = createContext<BidContextType | undefined>(undefined);

export const BidProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuthContext();
  const { toast } = useToast();
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(false);

  const submitBid = async (
    jobId: string,
    bidAmount: number,
    estimatedTime?: string,
    message?: string
  ): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to place a bid",
        variant: "destructive",
      });
      return false;
    }

    try {
      const { data, error } = await (supabase as any)
        .from("bids")
        .insert({
          job_id: jobId,
          worker_id: user.id,
          bid_amount: bidAmount,
          estimated_time: estimatedTime || null,
          message: message || null,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      setBids((prev) => [...prev, data]);
      toast({
        title: "Bid Submitted",
        description: "Your bid has been submitted successfully.",
      });
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to submit bid",
        variant: "destructive",
      });
      return false;
    }
  };

  const acceptBid = async (bidId: string): Promise<boolean> => {
    try {
      const { error } = await (supabase as any)
        .from("bids")
        .update({ status: "accepted" })
        .eq("id", bidId);

      if (error) throw error;

      // Reject all other bids for the same job
      const bid = bids.find((b) => b.id === bidId);
      if (bid) {
        await (supabase as any)
          .from("bids")
          .update({ status: "rejected" })
          .eq("job_id", bid.job_id)
          .neq("id", bidId);
      }

      setBids((prev) =>
        prev.map((b) => (b.id === bidId ? { ...b, status: "accepted" } : b))
      );

      toast({
        title: "Bid Accepted",
        description: "The bid has been accepted and the job is now in progress.",
      });
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to accept bid",
        variant: "destructive",
      });
      return false;
    }
  };

  const rejectBid = async (bidId: string): Promise<boolean> => {
    try {
      const { error } = await (supabase as any)
        .from("bids")
        .update({ status: "rejected" })
        .eq("id", bidId);

      if (error) throw error;

      setBids((prev) =>
        prev.map((b) => (b.id === bidId ? { ...b, status: "rejected" } : b))
      );

      toast({
        title: "Bid Rejected",
        description: "The bid has been rejected.",
      });
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to reject bid",
        variant: "destructive",
      });
      return false;
    }
  };

  const fetchBidsForJob = async (jobId: string) => {
    setLoading(true);
    try {
      const { data: bidsData, error: bidsError } = await (supabase as any)
        .from("bids")
        .select("*")
        .eq("job_id", jobId)
        .order("created_at", { ascending: false });

      if (bidsError) throw bidsError;

      // Fetch profiles with ratings for each bid
      const bidsWithProfiles = await Promise.all(
        (bidsData || []).map(async (bid) => {
          const { data: profileData } = await (supabase as any)
            .from("profiles")
            .select("full_name, avatar_url, phone, average_rating, total_reviews")
            .eq("id", bid.worker_id)
            .single();

          return {
            ...bid,
            profiles: profileData || null,
          };
        })
      );

      setBids(bidsWithProfiles);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch bids",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchBidsForWorker = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data: bidsData, error: bidsError } = await (supabase as any)
        .from("bids")
        .select("*")
        .eq("worker_id", user.id)
        .order("created_at", { ascending: false });

      if (bidsError) throw bidsError;

      // Fetch job details for each bid
      if (bidsData && bidsData.length > 0) {
        const jobIds = [...new Set(bidsData.map((bid: any) => bid.job_id))];
        const { data: jobsData } = await (supabase as any)
          .from("jobs")
          .select("id, title, description, category, proposed_price, status, client_id")
          .in("id", jobIds);

        // Merge job data with bids
        const bidsWithJobs = bidsData.map((bid: any) => {
          const job = jobsData?.find((j: any) => j.id === bid.job_id);
          return {
            ...bid,
            job: job || null,
          };
        });

        setBids(bidsWithJobs);
      } else {
        setBids([]);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch bids",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <BidContext.Provider
      value={{
        bids,
        loading,
        submitBid,
        acceptBid,
        rejectBid,
        fetchBidsForJob,
        fetchBidsForWorker,
      }}
    >
      {children}
    </BidContext.Provider>
  );
};

export const useBidContext = () => {
  const context = useContext(BidContext);
  if (context === undefined) {
    throw new Error("useBidContext must be used within a BidProvider");
  }
  return context;
};

