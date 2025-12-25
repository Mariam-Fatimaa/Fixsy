import { useEffect, useState } from "react";
import { useBidContext } from "@/contexts/BidContext";
import { useChatContext } from "@/contexts/ChatContext";
import { useAuthContext } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, MessageSquare, Loader2, Star } from "lucide-react";
import ChatWindow from "./ChatWindow";

interface BidListProps {
  jobId: string;
  jobOwnerId: string;
  onBidStatusChange?: () => void;
}

const BidList = ({ jobId, jobOwnerId, onBidStatusChange }: BidListProps) => {
  const { user } = useAuthContext();
  const { bids, loading, acceptBid, rejectBid, fetchBidsForJob } = useBidContext();
  const { fetchMessages } = useChatContext();

  const [chatBidId, setChatBidId] = useState<string | null>(null);
  const isJobOwner = user?.id === jobOwnerId;

  useEffect(() => {
    fetchBidsForJob(jobId);
  }, [jobId]);

  const handleAccept = async (bidId: string) => {
    const success = await acceptBid(bidId);
    if (success) onBidStatusChange?.();
  };

  const handleReject = async (bidId: string) => {
    const success = await rejectBid(bidId);
    if (success) onBidStatusChange?.();
  };

  const toggleChat = (bidderId: string) => {
    setChatBidId(chatBidId === bidderId ? null : bidderId);
    fetchMessages(jobId);
  };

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

  if (loading)
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );

  if (bids.length === 0)
    return <div className="text-center py-8 text-muted-foreground">No bids yet for this job.</div>;

  return (
    <div className="flex gap-4 relative">
      {/* Bid list with smooth scroll */}
      <div
        className={`flex-1 space-y-4 max-h-[80vh] overflow-y-auto pr-2 transition-all ${
          chatBidId ? "lg:mr-96" : ""
        } scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100`}
      >
        {bids.map((bid) => {
          const totalReviews = Number(bid.profiles?.total_reviews) || 0;
          const averageRating = Number(bid.profiles?.average_rating) || 0;

          return (
            <Card key={bid.id} className="shadow-sm transition-all hover:shadow-md">
              <CardHeader className="pb-3 sticky top-0 bg-white z-10 border-b">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    {bid.profiles?.avatar_url ? (
                      <img
                        src={bid.profiles.avatar_url}
                        alt={bid.profiles.full_name || "Worker"}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                        {bid.profiles?.full_name?.charAt(0) || "?"}
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-base">{bid.profiles?.full_name || "Unknown Worker"}</CardTitle>
                      <p className="text-sm font-semibold text-gray-900">${bid.bid_amount.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {getStatusBadge(bid.status)}

                    {/* Review stars or "No reviews yet" */}
                    {totalReviews > 0 ? (
                      <div className="flex items-center gap-1 text-yellow-400 text-sm">
                        {Array.from({ length: Math.round(averageRating) }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        ))}
                        <span className="text-xs text-gray-600">({totalReviews})</span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">No reviews yet</span>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {bid.estimated_time && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Estimated Time:</strong> {bid.estimated_time}
                  </p>
                )}

                {bid.message && (
                  <p className="text-sm text-gray-700">{bid.message}</p>
                )}

                <p className="text-xs text-muted-foreground">
                  Submitted: {new Date(bid.created_at).toLocaleDateString()}
                </p>

                {/* Accept/Reject buttons for job owner */}
                {isJobOwner && bid.status === "pending" && (
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      onClick={() => handleAccept(bid.id)}
                      className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleReject(bid.id)}
                      className="flex items-center gap-1"
                    >
                      <XCircle className="w-4 h-4" /> Reject
                    </Button>
                  </div>
                )}

                {/* Chat button for accepted bids */}
                {bid.status === "accepted" && (
                  <Button
                    size="sm"
                    onClick={() => toggleChat(bid.worker_id)}
                    className="mt-2 bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-1"
                  >
                    <MessageSquare className="w-4 h-4" /> {chatBidId === bid.worker_id ? "Close Chat" : "Open Chat"}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Floating responsive chat panel */}
      {chatBidId && (
        <div
          className={`fixed top-0 right-0 bottom-0 w-full max-w-md lg:max-w-96 bg-white shadow-2xl border border-gray-200 rounded-l-lg overflow-hidden flex flex-col z-50
                      transform transition-transform duration-300 ease-in-out
                      ${chatBidId ? "translate-x-0" : "translate-x-full"}`}
        >
          <ChatWindow
            jobId={jobId}
            receiverId={chatBidId}
            onClose={() => setChatBidId(null)}
          />
        </div>
      )}
    </div>
  );
};

export default BidList;
