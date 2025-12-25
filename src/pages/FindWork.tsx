import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import JobBoard from "@/components/JobBoard";
import { Job } from "@/components/Types/JobTypes";
import { Loader2 } from "lucide-react";

const FindWork = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const { data, error } = await supabase
          .from("jobs")
          .select(`
            id,
            title,
            description,
            category,
            proposed_price,
            location_address,
            created_at,
            images,
            client_id,
            profiles:profiles!jobs_client_profile_fkey (
              full_name,
              avatar_url
            )
          `)
          .in("status", ["open"])
          .order("created_at", { ascending: false });

        if (error) throw error;

        const jobsMapped: Job[] = Array.isArray(data)
          ? data.map((job: any) => ({
              id: job.id,
              title: job.title,
              description: job.description,
              category: job.category,
              proposed_price: job.proposed_price,
              location_address: job.location_address,
              created_at: job.created_at,
              images: job.images ?? [],
              client_id: job.client_id,
              profiles: job.profiles
                ? {
                    full_name: job.profiles.full_name ?? null,
                    avatar_url: job.profiles.avatar_url ?? null,
                  }
                : null,
            }))
          : [];

        setJobs(jobsMapped);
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
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        <span className="mt-3 text-lg text-gray-700">Loading jobs...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
      {/* Header */}
      <div className="text-center mb-10 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
          Browse Jobs
        </h1>
        <p className="text-gray-500 mt-2 text-base sm:text-lg">
          Discover your next opportunity and place competitive bids
        </p>
      </div>

      {/* Job Board */}
      <div className="max-w-7xl mx-auto">
        <JobBoard jobs={jobs} />
      </div>
    </div>
  );
};

export default FindWork;
