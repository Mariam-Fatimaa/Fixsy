import { Job } from "@/components/Types/JobTypes";
import { X } from "lucide-react";
import { useState } from "react";
import { useAuthContext } from "@/contexts/AuthContext";
import BidForm from "./BidForm";

interface JobDetailsPageProps {
  job: Job;
  onClose: () => void;
}

const JobDetailsPage = ({ job, onClose }: JobDetailsPageProps) => {
  const { user } = useAuthContext();
  const [showBidForm, setShowBidForm] = useState(false);
  const isOwner = user?.id === job.client_id;

  return (
    <>
      {/* Overlay - behind everything, only closes primary drawer */}
      <div
        className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Primary Job Details Drawer - 60-65% width when bid form is open */}
      <div 
        className={`fixed inset-y-0 right-0 z-50 bg-white h-full overflow-y-auto shadow-xl p-6 flex flex-col transition-all duration-300 ease-in-out scrollbar-light ${
          showBidForm ? 'w-[60%] lg:w-[65%]' : 'w-full max-w-md'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-200"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Images */}
          {job.images && job.images.length > 0 && (
            <div className="flex gap-2 overflow-x-auto mb-4">
              {job.images.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={job.title}
                  className="h-40 w-40 object-cover rounded-lg flex-shrink-0"
                />
              ))}
            </div>
          )}

          {/* Job Info */}
          <h2 className="text-2xl font-bold mb-2">{job.title}</h2>
          <p className="text-gray-600 mb-4">{job.description}</p>

          <div className="flex justify-between items-center text-sm text-gray-700 mb-4">
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{job.category}</span>
            <span className="font-semibold">${job.proposed_price || "N/A"}</span>
          </div>

          {/* Client Info */}
          <div className="border-t pt-4 mb-4">
            <h3 className="font-semibold mb-2">Posted By</h3>
            <div className="flex items-center gap-3">
              {job.profiles?.avatar_url ? (
                <img
                  src={job.profiles.avatar_url}
                  alt={job.profiles.full_name || "Client"}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                  {job.profiles?.full_name?.charAt(0).toUpperCase() || "?"}
                </div>
              )}
              <div>
                <p className="font-semibold text-sm">{job.profiles?.full_name || "Unknown Client"}</p>
                <p className="text-xs text-gray-400">{new Date(job.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Place Bid Button */}
          {user && !isOwner && (
            <button
              onClick={() => setShowBidForm(true)}
              className="mt-auto w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Place Bid
            </button>
          )}
          {!user && (
            <button
              onClick={() => window.location.href = "/auth"}
              className="mt-auto w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Sign In to Place Bid
            </button>
          )}
        </div>

      {/* Secondary Bid Form Drawer */}
      {showBidForm && (
        <BidForm
          jobId={job.id}
          jobTitle={job.title}
          bidderId={user?.id}
          onClose={() => setShowBidForm(false)}
          onSuccess={() => {
            setShowBidForm(false);
            // Keep primary drawer open - don't call onClose()
          }}
        />
      )}
    </>
  );
};

export default JobDetailsPage;
