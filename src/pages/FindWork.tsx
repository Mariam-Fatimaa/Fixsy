import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import JobBoard from "@/components/JobBoard";
import { Loader2 } from "lucide-react";

interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  proposed_price: number | null;
  location_address: string | null;
  created_at: string;
  images: string[] | null;
  client_id: string;
  profiles?: {
    full_name: string | null;
  } | null;
}

const FindWork = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const { data, error } = await supabase
          .from('jobs')
          .select(`
            *,
            profiles (
              full_name
            )
          `)
          .eq('status', 'open')
          .order('created_at', { ascending: false });

        if (error) {
          throw error;
        }

        setJobs((data as any) || []);
      } catch (error: any) {
        toast({
          title: "Error Loading Jobs",
          description: error.message || "An unexpected error occurred.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading jobs...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <JobBoard jobs={jobs} />
    </div>
  );
};

export default FindWork;