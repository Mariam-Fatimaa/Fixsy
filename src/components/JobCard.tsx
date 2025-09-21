import React from "react";
import { Job } from "./Types/JobTypes";
import { Users, Calendar } from "lucide-react";

interface JobCardProps {
  job: Job;
  onClick?: (job: Job) => void;
}

const JobCard = ({ job, onClick }: JobCardProps) => {
  const handleClick = () => onClick?.(job);

  return (
    <div
      className="bg-white rounded-2xl shadow-md p-5 cursor-pointer hover:shadow-xl transition duration-200"
      onClick={handleClick}
    >
      {/* Client Info */}
      <div className="flex items-center mb-4">
        {job.profiles?.avatar_url ? (
          <img
            src={job.profiles.avatar_url}
            alt={job.profiles.full_name || "Client"}
            className="w-12 h-12 rounded-full object-cover mr-3"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold mr-3">
            {job.profiles?.full_name?.charAt(0).toUpperCase() || "?"}
          </div>
        )}
        <div>
          <h3 className="font-semibold text-gray-900">{job.profiles?.full_name || "Unknown Client"}</h3>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Calendar className="w-3 h-3" />
            <span>{new Date(job.created_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Job Title */}
      <h2 className="text-lg font-bold text-gray-900 mb-2">{job.title}</h2>

      {/* Job Description */}
      <p className="text-gray-600 text-sm line-clamp-3 mb-3">{job.description}</p>

      {/* Job Info */}
      <div className="flex justify-between items-center text-sm text-gray-700">
        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
          {job.category}
        </span>
        <span className="font-semibold text-gray-900">${job.proposed_price || "N/A"}</span>
      </div>
    </div>
  );
};

export default JobCard;
