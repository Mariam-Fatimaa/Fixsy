import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useBidContext } from "@/contexts/BidContext";
import { Loader2, X } from "lucide-react";

interface BidFormProps {
  jobId: string;
  jobTitle: string;
  bidderId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const BidForm = ({
  jobId,
  jobTitle,
  bidderId,
  onClose,
  onSuccess,
}: BidFormProps) => {
  const { submitBid } = useBidContext();

  const [bidAmount, setBidAmount] = useState("");
  const [estimatedTime, setEstimatedTime] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidAmount || parseFloat(bidAmount) <= 0) return;

    setSubmitting(true);

    const success = await submitBid(
      jobId,
      parseFloat(bidAmount),
      estimatedTime || undefined,
      message || undefined
    );

    setSubmitting(false);

    if (success) {
      setBidAmount("");
      setEstimatedTime("");
      setMessage("");
      onSuccess?.();
      onClose();
    }
  };

  /* -------------------- MOBILE MODAL -------------------- */
  if (isMobile) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center">
        <div
          className="fixed inset-0 bg-black/50"
          onClick={onClose}
        />

        <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Place a Bid</h2>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-gray-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-sm text-gray-600 mb-4">Job: {jobTitle}</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Bid Amount ($)</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Estimated Time</Label>
              <Input
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(e.target.value)}
                placeholder="e.g., 2–3 hours"
              />
            </div>

            <div className="space-y-2">
              <Label>Message (Optional)</Label>
              <Textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Bid"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  /* -------------------- DESKTOP DRAWER -------------------- */
  return (
    <div className="fixed inset-y-0 right-0 z-[55] w-[40%] bg-white shadow-2xl border-l overflow-y-auto">
      <div className="sticky top-0 bg-white p-6 border-b flex justify-between items-center">
        <h2 className="text-xl font-bold">Place a Bid</h2>
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-gray-200"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-4">
        <p className="text-sm text-gray-600">Job: {jobTitle}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder="Bid Amount ($)"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            required
          />

          <Input
            placeholder="Estimated Time"
            value={estimatedTime}
            onChange={(e) => setEstimatedTime(e.target.value)}
          />

          <Textarea
            rows={4}
            placeholder="Message (Optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Bid"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BidForm;
