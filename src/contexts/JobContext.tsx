import { createContext, useContext, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type JobStatus = "open" | "in_progress" | "completed" | "cancelled";

interface JobContextType {
  updateJobStatus: (jobId: string, status: JobStatus) => Promise<boolean>;
  markJobAsCompleted: (jobId: string) => Promise<boolean>;
}

const JobContext = createContext<JobContextType | undefined>(undefined);

export const JobProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();

  const updateJobStatus = async (
    jobId: string,
    status: JobStatus
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from("jobs")
        .update({ status })
        .eq("id", jobId);

      if (error) throw error;

      toast({
        title: "Status Updated",
        description: `Job status updated to ${status.replace("_", " ")}`,
      });
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update job status",
        variant: "destructive",
      });
      return false;
    }
  };

  const markJobAsCompleted = async (jobId: string): Promise<boolean> => {
    return updateJobStatus(jobId, "completed");
  };

  return (
    <JobContext.Provider
      value={{
        updateJobStatus,
        markJobAsCompleted,
      }}
    >
      {children}
    </JobContext.Provider>
  );
};

export const useJobContext = () => {
  const context = useContext(JobContext);
  if (context === undefined) {
    throw new Error("useJobContext must be used within a JobProvider");
  }
  return context;
};

