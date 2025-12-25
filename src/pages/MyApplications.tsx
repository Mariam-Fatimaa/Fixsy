import { useEffect, useState } from "react";
import { useBidContext } from "@/contexts/BidContext";
import { useAuthContext } from "@/contexts/AuthContext";
import { useChatContext } from "@/contexts/ChatContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, MessageSquare, Eye, Calendar, DollarSign, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ChatWindow from "@/components/ChatWindow";
import JobDetailsPage from "@/components/JobDetailsPage";
import { Job } from "@/components/Types/JobTypes";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const MyApplications = () => {
  const { user } = useAuthContext();
  const { bids, loading, fetchBidsForWorker } = useBidContext();
  const { fetchMessages } = useChatContext();

  const [jobDetails, setJobDetails] = useState<Record<string, any>>({});
  const [combinedBids, setCombinedBids] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Fetch bids for current worker
  useEffect(() => {
    if (user) fetchBidsForWorker();
  }, [user]);

  // Fetch job details with linked profiles
  useEffect(() => {
    if (!bids.length) return;

    const fetchJobDetails = async () => {
      try {
        const jobIds = [...new Set(bids.map(bid => bid.job_id))];
        const { data, error } = await supabase
          .from("jobs")
          .select(`
            *,
            profiles:profiles (
              full_name,
              avatar_url
            )
          `)
          .in("id", jobIds);

        if (error) throw error;

        const jobMap: Record<string, any> = {};
        (data || []).forEach(job => {
          jobMap[job.id] = {
            ...job,
            profiles: job.profiles
              ? {
                  full_name: job.profiles.full_name ?? null,
                  avatar_url: job.profiles.avatar_url ?? null,
                }
              : null,
          };
        });

        setJobDetails(jobMap);
      } catch (err) {
        console.error("Failed to fetch job details:", err);
      }
    };

    fetchJobDetails();
  }, [bids]);

  // Combine bids with job details
  useEffect(() => {
    if (!bids.length || !Object.keys(jobDetails).length) {
      setCombinedBids([]);
      return;
    }

    const combined = bids
      .map(bid => {
        const job = jobDetails[bid.job_id];
        if (!job) return null;
        return { ...bid, job };
      })
      .filter(Boolean);

    setCombinedBids(combined);
  }, [bids, jobDetails]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge className="bg-green-500 text-white">Accepted</Badge>;
      case "rejected":
        return <Badge className="bg-red-500 text-white">Rejected</Badge>;
      default:
        return <Badge className="bg-yellow-500 text-white">Pending</Badge>;
    }
  };

  const handleStartConversation = (jobId: string, clientId: string) => {
    setSelectedJobId(jobId);
    setSelectedClientId(clientId);
    fetchMessages(jobId);
    setShowChat(true);
  };

  const filteredBids =
    filterStatus === "all"
      ? combinedBids
      : combinedBids.filter(b => b.status === filterStatus);

  if (loading && !bids.length) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">My Applications</h1>
        <p className="text-muted-foreground">
          View and manage all your job applications and bids
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={filterStatus} onValueChange={setFilterStatus} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All ({combinedBids.length})</TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({combinedBids.filter(b => b.status === "pending").length})
          </TabsTrigger>
          <TabsTrigger value="accepted">
            Accepted ({combinedBids.filter(b => b.status === "accepted").length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({combinedBids.filter(b => b.status === "rejected").length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Applications List */}
      {filteredBids.length === 0 ? (
        <div className="text-center py-20 border rounded-lg bg-muted/30">
          <h2 className="text-xl font-semibold mb-2">
            {filterStatus === "all"
              ? "No applications yet"
              : `No ${filterStatus} applications`}
          </h2>
          <p className="text-muted-foreground mb-6">
            {filterStatus === "all"
              ? "Start applying to jobs to see your applications here."
              : `You don't have any ${filterStatus} applications.`}
          </p>
          {filterStatus === "all" && (
            <Button
              onClick={() => (window.location.href = "/find-work")}
              className="bg-gradient-primary text-white hover:opacity-90"
            >
              Browse Jobs
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredBids.map(bid => {
            const job = bid.job;
            return (
              <Card key={bid.id} className="shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-lg">{job.title}</CardTitle>
                        {getStatusBadge(bid.status)}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {job.description}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold">Your Bid:</span>
                        <span>${bid.bid_amount.toFixed(2)}</span>
                      </div>
                      {bid.estimated_time && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="font-semibold">Estimated Time:</span>
                          <span>{bid.estimated_time}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className="font-semibold">Applied:</span>
                        <span>{new Date(bid.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {job.proposed_price && (
                        <div className="text-sm">
                          <span className="font-semibold">Job Budget:</span> ${job.proposed_price}
                        </div>
                      )}
                      <div className="text-sm">
                        <span className="font-semibold">Category:</span>{" "}
                        <span className="capitalize">{job.category.replace("_", " ")}</span>
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold">Job Status:</span>{" "}
                        <Badge variant="outline">{job.status || "open"}</Badge>
                      </div>
                    </div>
                  </div>

                  {bid.message && (
                    <div className="mb-4 p-3 bg-muted rounded-lg">
                      <p className="text-sm font-semibold mb-1">Your Message:</p>
                      <p className="text-sm text-muted-foreground">{bid.message}</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-4 border-t">
                    <Button variant="outline" size="sm" onClick={() => setSelectedJob(job)}>
                      <Eye className="w-4 h-4 mr-1" /> View Job
                    </Button>
                    {bid.status === "accepted" && (
                      <Button
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                        onClick={() => handleStartConversation(bid.job_id, job.client_id)}
                      >
                        <MessageSquare className="w-4 h-4 mr-1" /> Start Conversation
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Job Details Drawer */}
      {selectedJob && (
        <JobDetailsPage job={selectedJob} onClose={() => setSelectedJob(null)} />
      )}

      {/* Chat Window */}
      {showChat && selectedJobId && selectedClientId && (
        <ChatWindow
          jobId={selectedJobId}
          receiverId={selectedClientId}
          onClose={() => {
            setShowChat(false);
            setSelectedJobId(null);
            setSelectedClientId(null);
          }}
        />
      )}
    </div>
  );
};

export default MyApplications;
