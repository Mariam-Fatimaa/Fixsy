import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Loader2, Plus, MapPin, MoreHorizontal } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useAuthContext } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useJobContext } from "@/contexts/JobContext";

import BidList from "@/components/BidList";
import ReviewForm from "@/components/ReviewForm";
import * as Dialog from "@radix-ui/react-dialog";
import Lottie from "lottie-react";
import emptyAnimation from "@/assets/lottie/Cart Empty State.json"

/* ================= TYPES ================= */
type Category =
  | "cleaning"
  | "plumbing"
  | "electrical"
  | "handyman"
  | "hvac"
  | "painting"
  | "assembly"
  | "yard_work"
  | "moving"
  | "other";

interface Job {
  id: string;
  title: string;
  description: string;
  category: Category;
  proposed_price: number | null;
  location_address: string | null;
  images: string[];
  created_at: string;
  status?: "open" | "in_progress" | "completed" | "cancelled";
}

/* ================= HELPERS ================= */
const filterJobs = (jobs: Job[], tab: string) => {
  if (tab === "active") return jobs.filter(j => j.status === "open");
  if (tab === "approved") return jobs.filter(j => j.status === "in_progress");
  if (tab === "completed") return jobs.filter(j => j.status === "completed");
  return jobs;
};

const getStatusBadge = (status?: string) => {
  switch (status) {
    case "in_progress":
      return <Badge className="bg-blue-500 text-white">Approved</Badge>;
    case "completed":
      return <Badge className="bg-green-500 text-white">Completed</Badge>;
    case "cancelled":
      return <Badge className="bg-red-500 text-white">Cancelled</Badge>;
    default:
      return <Badge className="bg-yellow-500 text-white">Active</Badge>;
  }
};

/* ================= COMPONENT ================= */
const MyJobs = () => {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { markJobAsCompleted } = useJobContext();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);
  const [editJob, setEditJob] = useState<Job | null>(null);
  const [updating, setUpdating] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewJobId, setReviewJobId] = useState<string | null>(null);
  const [reviewRevieweeId, setReviewRevieweeId] = useState<string | null>(null);
  const [openMenuJobId, setOpenMenuJobId] = useState<string | null>(null);

  /* ================= FETCH JOBS ================= */
  useEffect(() => {
    if (!user) return;
    const fetchJobs = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("jobs")
        .select("*")
        .eq("client_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        toast({
          title: "Error fetching jobs",
          description: error.message,
          variant: "destructive",
        });
      } else {
        setJobs(data || []);
      }
      setLoading(false);
    };
    fetchJobs();
  }, [user, toast]);

  /* ================= ACTIONS ================= */
  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("jobs").delete().eq("id", id);
    if (!error) setJobs(prev => prev.filter(j => j.id !== id));
    setDeleteJobId(null);
  };

  const handleUpdate = async () => {
    if (!editJob) return;
    setUpdating(true);
    const { data, error } = await supabase
      .from("jobs")
      .update({
        title: editJob.title,
        description: editJob.description,
        category: editJob.category,
        proposed_price: editJob.proposed_price,
        location_address: editJob.location_address,
      })
      .eq("id", editJob.id)
      .select();

    if (!error && data?.[0]) setJobs(prev => prev.map(j => (j.id === editJob.id ? data[0] : j)));
    setEditJob(null);
    setUpdating(false);
  };

  const handleCompleteJob = async (jobId: string) => {
    const { data } = await supabase
      .from("bids")
      .select("worker_id")
      .eq("job_id", jobId)
      .eq("status", "accepted")
      .single();

    if (data) {
      setReviewJobId(jobId);
      setReviewRevieweeId(data.worker_id);
      setShowReviewForm(true);
    } else {
      const success = await markJobAsCompleted(jobId);
      if (success) setJobs(prev => prev.map(j => (j.id === jobId ? { ...j, status: "completed" } : j)));
    }
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin h-6 w-6" />
      </div>
    );

  /* ================= UI ================= */
  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">My Jobs</h1>
        <Button
          onClick={() => navigate("/post-job")}
          className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md hover:opacity-90"
        >
          <Plus className="mr-2 h-4 w-4" /> Post Job
        </Button>
      </div>

      {/* TABS */}
      <Tabs defaultValue="active">
        <TabsList className="mb-6 border-b border-gray-200">
          <TabsTrigger value="active">Active Jobs</TabsTrigger>
          <TabsTrigger value="approved">Approved Jobs</TabsTrigger>
          <TabsTrigger value="completed">Completed Jobs</TabsTrigger>
        </TabsList>

        {["active", "approved", "completed"].map(tab => {
          const filteredJobs = filterJobs(jobs, tab);

          return (
            <TabsContent key={tab} value={tab}>
              {filteredJobs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                  {/* Lottie Animation */}
                  <Lottie animationData={emptyAnimation} loop={true} className="w-40 h-40 opacity-70" />
                  <h2 className="text-xl font-semibold text-gray-700">
                    No {tab === "active" ? "active" : tab} jobs yet
                  </h2>
                  <p className="text-gray-500 max-w-xs">
                    Looks like you haven't posted any {tab === "active" ? "active" : tab} jobs. Start by posting a new job to attract workers.
                  </p>
                  <Button
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
                    onClick={() => navigate("/post-job")}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Post a Job
                  </Button>
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredJobs.map(job => {
                    const expanded = expandedJobId === job.id;
                    return (
                      <Card
                        key={job.id}
                        className="relative group hover:shadow-lg transition-shadow duration-300 rounded-xl cursor-pointer"
                      >
                        {/* Card Header */}
                        <CardHeader className="flex flex-col gap-1">
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg font-semibold text-gray-800 truncate">{job.title}</CardTitle>

                            {/* 3 DOT MENU */}
                            <div className="relative">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={e => {
                                  e.stopPropagation();
                                  setOpenMenuJobId(openMenuJobId === job.id ? null : job.id);
                                }}
                              >
                                <MoreHorizontal />
                              </Button>

                              {openMenuJobId === job.id && (
                                <div
                                  className="absolute right-0 top-10 w-44 bg-white border border-gray-200 rounded-md shadow-lg z-50"
                                  onClick={e => e.stopPropagation()}
                                >
                                  <button
                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 transition-colors"
                                    onClick={() => {
                                      setOpenMenuJobId(null);
                                      setTimeout(() => setEditJob(job), 0);
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="w-full px-4 py-2 text-left text-red-600 hover:bg-gray-100 transition-colors"
                                    onClick={() => {
                                      setOpenMenuJobId(null);
                                      setTimeout(() => setDeleteJobId(job.id), 0);
                                    }}
                                  >
                                    Delete
                                  </button>
                                  {job.status === "in_progress" && (
                                    <button
                                      className="w-full px-4 py-2 text-left text-green-600 hover:bg-gray-100 transition-colors"
                                      onClick={() => {
                                        setOpenMenuJobId(null);
                                        setTimeout(() => handleCompleteJob(job.id), 0);
                                      }}
                                    >
                                      Mark as Completed
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          <div>{getStatusBadge(job.status)}</div>
                        </CardHeader>

                        {/* Card Content */}
                        <CardContent className="space-y-2">
                          <p className="text-gray-600 text-sm">{job.description}</p>
                          {job.location_address && (
                            <p className="flex items-center text-sm text-gray-500">
                              <MapPin className="mr-1 h-4 w-4" /> {job.location_address}
                            </p>
                          )}
                          {job.proposed_price && (
                            <p className="font-medium text-sm text-gray-700">Budget: ${job.proposed_price}</p>
                          )}
                          {job.images?.length > 0 && (
                            <Button
                              variant="link"
                              className="px-0 text-indigo-600 hover:underline"
                              onClick={() => setExpandedJobId(expanded ? null : job.id)}
                            >
                              {expanded ? "Hide Images" : "View More"}
                            </Button>
                          )}
                          {expanded && (
                            <div className="flex gap-2 flex-wrap mt-2">
                              {job.images.map((img, i) => (
                                <img
                                  key={i}
                                  src={img}
                                  className="h-24 w-24 rounded-md border object-cover transition-transform hover:scale-105"
                                />
                              ))}
                            </div>
                          )}
                        </CardContent>

                        {/* Footer */}
                        <div className="border-t border-gray-200 p-4">
                          <Button
                            variant="outline"
                            className="w-full text-gray-700 hover:bg-gray-100"
                            onClick={() => setSelectedJobId(job.id)}
                          >
                            View Bids
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      {/* ================= MODALS (Edit/Delete/Bid/Review) ================= */}
      {/* Edit Modal */}
      <Dialog.Root open={!!editJob} onOpenChange={o => !o && setEditJob(null)}>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-2xl max-h-[90vh] overflow-auto shadow-lg">
          {editJob && (
            <form className="space-y-4">
              <Dialog.Title className="text-xl font-bold">Edit Job</Dialog.Title>
              <Label>Title</Label>
              <Input value={editJob.title} onChange={e => setEditJob({ ...editJob, title: e.target.value })} />
              <Label>Category</Label>
              <Select value={editJob.category} onValueChange={v => setEditJob({ ...editJob, category: v as Category })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["cleaning", "plumbing", "electrical", "handyman", "hvac", "painting", "assembly", "yard_work", "moving", "other"].map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Label>Description</Label>
              <Textarea value={editJob.description} onChange={e => setEditJob({ ...editJob, description: e.target.value })} />
              <Label>Budget</Label>
              <Input type="number" value={editJob.proposed_price || ""} onChange={e => setEditJob({ ...editJob, proposed_price: Number(e.target.value) || null })} />
              <Label>Location</Label>
              <Input value={editJob.location_address || ""} onChange={e => setEditJob({ ...editJob, location_address: e.target.value })} />
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setEditJob(null)}>Cancel</Button>
                <Button onClick={handleUpdate} disabled={updating}>{updating ? <Loader2 className="animate-spin" /> : "Update"}</Button>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Root>

      {/* Delete Modal */}
      <Dialog.Root open={!!deleteJobId} onOpenChange={o => !o && setDeleteJobId(null)}>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-96 -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg">
          <Dialog.Title className="font-bold mb-4">Confirm Delete</Dialog.Title>
          <p className="mb-4 text-sm text-gray-600">Are you sure you want to delete this job?</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteJobId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteJobId && handleDelete(deleteJobId)}>Delete</Button>
          </div>
        </Dialog.Content>
      </Dialog.Root>

      {/* Bid Modal */}
      {selectedJobId && (
        <Dialog.Root open onOpenChange={() => setSelectedJobId(null)}>
          <Dialog.Overlay className="fixed inset-0 bg-black/50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-xl max-h-[80vh] overflow-auto shadow-lg">
            <Dialog.Title className="text-xl font-bold mb-4">Bids</Dialog.Title>
            <BidList jobId={selectedJobId} jobOwnerId={user?.id || ""} onBidStatusChange={() => { }} />
            <div className="flex justify-end mt-4">
              <Button variant="outline" onClick={() => setSelectedJobId(null)}>Close</Button>
            </div>
          </Dialog.Content>
        </Dialog.Root>
      )}

      {/* Review Form */}
      {showReviewForm && reviewJobId && reviewRevieweeId && (
        <ReviewForm
          jobId={reviewJobId}
          revieweeId={reviewRevieweeId}
          onClose={() => { setShowReviewForm(false); setReviewJobId(null); setReviewRevieweeId(null); }}
          onSuccess={async () => {
            const success = await markJobAsCompleted(reviewJobId);
            if (success) setJobs(prev => prev.map(j => (j.id === reviewJobId ? { ...j, status: "completed" } : j)));
          }}
        />
      )}
    </div>
  );
};

export default MyJobs;



// import { Card, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { supabase } from "@/integrations/supabase/client";
// import { useAuthContext } from "@/contexts/AuthContext";
// import {
//   Loader2,
//   Plus,
//   Edit,
//   Trash2,
//   MapPin,
//   CheckCircle2,
//   MoreHorizontal,
// } from "lucide-react";
// import { useToast } from "@/hooks/use-toast";
// import * as Dialog from "@radix-ui/react-dialog";
// import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
// import { useNavigate } from "react-router-dom";
// import { useState, useEffect } from "react";
// import { Badge } from "@/components/ui/badge";
// import BidList from "@/components/BidList";
// import { useJobContext } from "@/contexts/JobContext";
// import ReviewForm from "@/components/ReviewForm";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// type Category =
//   | "cleaning"
//   | "plumbing"
//   | "electrical"
//   | "handyman"
//   | "hvac"
//   | "painting"
//   | "assembly"
//   | "yard_work"
//   | "moving"
//   | "other";

// interface Job {
//   id: string;
//   title: string;
//   description: string;
//   category: Category;
//   proposed_price: number | null;
//   location_address: string | null;
//   images: string[];
//   created_at: string;
//   status?: "open" | "in_progress" | "completed" | "cancelled";
//   accepted_bid_id?: string | null;
// }

// const MyJobs = () => {
//   const { user } = useAuthContext();
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const { markJobAsCompleted } = useJobContext();

//   const [jobs, setJobs] = useState<Job[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
//   const [deleteJobId, setDeleteJobId] = useState<string | null>(null);
//   const [editJob, setEditJob] = useState<Job | null>(null);
//   const [updating, setUpdating] = useState(false);
//   const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
//   const [showReviewForm, setShowReviewForm] = useState(false);
//   const [reviewJobId, setReviewJobId] = useState<string | null>(null);
//   const [reviewRevieweeId, setReviewRevieweeId] = useState<string | null>(null);
//   const [activeTab, setActiveTab] = useState<"open" | "active" | "completed">(
//     "open"
//   );

//   useEffect(() => {
//     if (!user) return;

//     const fetchJobs = async () => {
//       setLoading(true);
//       const { data, error } = await supabase
//         .from("jobs")
//         .select("*")
//         .eq("client_id", user.id)
//         .order("created_at", { ascending: false });

//       if (error) {
//         toast({
//           title: "Error fetching jobs",
//           description: error.message,
//           variant: "destructive",
//         });
//       } else {
//         setJobs(data || []);
//       }
//       setLoading(false);
//     };

//     fetchJobs();
//   }, [user, toast]);

//   const handleDelete = async (id: string) => {
//     const { error } = await supabase.from("jobs").delete().eq("id", id);
//     if (error) {
//       toast({
//         title: "Delete failed",
//         description: error.message,
//         variant: "destructive",
//       });
//     } else {
//       setJobs((prev) => prev.filter((job) => job.id !== id));
//       toast({
//         title: "Job deleted",
//         description: "The job has been removed successfully.",
//       });
//     }
//     setDeleteJobId(null);
//   };

//   const handleUpdate = async () => {
//     if (!editJob) return;

//     if (!editJob.category) {
//       toast({
//         title: "Validation error",
//         description: "Please select a valid category",
//         variant: "destructive",
//       });
//       return;
//     }

//     setUpdating(true);
//     const { error, data } = await supabase
//       .from("jobs")
//       .update({
//         title: editJob.title,
//         description: editJob.description,
//         category: editJob.category,
//         proposed_price: editJob.proposed_price,
//         location_address: editJob.location_address,
//       })
//       .eq("id", editJob.id)
//       .select();

//     if (error) {
//       toast({
//         title: "Update failed",
//         description: error.message,
//         variant: "destructive",
//       });
//     } else if (data && data.length > 0) {
//       setJobs((prev) =>
//         prev.map((job) => (job.id === editJob.id ? { ...job, ...data[0] } : job))
//       );
//       toast({ title: "Job updated", description: "Changes have been saved." });
//       setEditJob(null);
//     }

//     setUpdating(false);
//   };

//   const handleCompleteJob = async (jobId: string) => {
//     // Get the accepted bid to find the worker
//     const { data: bidData } = await (supabase as any)
//       .from("bids")
//       .select("worker_id")
//       .eq("job_id", jobId)
//       .eq("status", "accepted")
//       .single();

//     if (bidData) {
//       setReviewJobId(jobId);
//       setReviewRevieweeId(bidData.worker_id);
//       setShowReviewForm(true);
//     } else {
//       // Complete without review if no accepted bid
//       const success = await markJobAsCompleted(jobId);
//       if (success) {
//         setJobs((prev) =>
//           prev.map((job) =>
//             job.id === jobId ? { ...job, status: "completed" } : job
//           )
//         );
//       }
//     }
//   };

//   const getStatusBadge = (status?: string) => {
//     switch (status) {
//       case "in_progress":
//         return <Badge className="bg-blue-500 text-white">In Progress</Badge>;
//       case "completed":
//         return <Badge className="bg-green-500 text-white">Completed</Badge>;
//       case "cancelled":
//         return <Badge className="bg-red-500 text-white">Cancelled</Badge>;
//       default:
//         return <Badge className="bg-yellow-500 text-white">Open</Badge>;
//     }
//   };

//   const filteredJobs = jobs.filter((job) => {
//     if (activeTab === "open") return job.status === "open";
//     if (activeTab === "active") return job.status === "in_progress";
//     if (activeTab === "completed") return job.status === "completed";
//     return false;
//   });

//   if (loading) {
//     return (
//       <div className="flex justify-center py-10">
//         <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
//       </div>
//     );
//   }

//   return (
//     <div className="container mx-auto max-w-6xl py-8 px-4">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-bold">My Jobs</h1>
//         <Button
//           onClick={() =>
//             navigate("/post-job", { state: { breadcrumbs: ["Home", "My Jobs"] } })
//           }
//           className="bg-gradient-primary text-white hover:opacity-90"
//         >
//           <Plus className="w-4 h-4 mr-2" /> Post New Job
//         </Button>
//       </div>

//       <Tabs
//         value={activeTab}
//         onValueChange={(val: "open" | "active" | "completed") =>
//           setActiveTab(val)
//         }
//       >
//         <TabsList className="mb-6">
//           <TabsTrigger value="open">Open Jobs</TabsTrigger>
//           <TabsTrigger value="active">Active Jobs</TabsTrigger>
//           <TabsTrigger value="completed">Completed Jobs</TabsTrigger>
//         </TabsList>

//         <TabsContent value={activeTab}>
//           {filteredJobs.length === 0 ? (
//             <div className="text-center py-20 border rounded-lg bg-muted/30">
//               <h2 className="text-xl font-semibold mb-2">No jobs here</h2>
//               <p className="text-muted-foreground mb-6">
//                 {activeTab === "open"
//                   ? "Jobs that are waiting for bids will appear here."
//                   : activeTab === "active"
//                     ? "Jobs currently in progress will appear here."
//                     : "Completed jobs will appear here."}
//               </p>
//             </div>
//           ) : (
//             <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3">
//               {filteredJobs.map((job) => {
//                 const isExpanded = expandedJobId === job.id;
//                 return (
//                   <Card
//                     key={job.id}
//                     className="w-full shadow-sm hover:shadow-md transition-shadow"
//                   >
//                     <CardHeader className="p-4 flex flex-col gap-2">
//                       {/* Top Row */}
//                       <div className="flex items-center justify-between">
//                         <div className="flex items-center gap-2 min-w-0 flex-1">
//                           <CardTitle
//                             className="text-base font-semibold truncate"
//                             title={job.title}
//                           >
//                             {job.title}
//                           </CardTitle>
//                           {getStatusBadge(job.status)}
//                         </div>

//                         {/* 3-dot menu */}
//                         <DropdownMenu.Root>
//                           <DropdownMenu.Trigger asChild>
//                             <Button variant="ghost" size="sm" className="p-1">
//                               <MoreHorizontal className="w-4 h-4" />
//                             </Button>
//                           </DropdownMenu.Trigger>
//                           <DropdownMenu.Content className="bg-white shadow-md rounded-md py-1 w-48">
//                             {job.status === "in_progress" && (
//                               <DropdownMenu.Item
//                                 className="px-3 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
//                                 onClick={() => handleCompleteJob(job.id)}
//                               >
//                                 <CheckCircle2 className="w-4 h-4" /> Mark as Completed
//                               </DropdownMenu.Item>
//                             )}
//                             <DropdownMenu.Item
//                               className="px-3 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
//                               onClick={() => setEditJob(job)}
//                             >
//                               <Edit className="w-4 h-4" /> Edit
//                             </DropdownMenu.Item>
//                             <DropdownMenu.Item
//                               className="px-3 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
//                               onClick={() => setDeleteJobId(job.id)}
//                             >
//                               <Trash2 className="w-4 h-4" /> Delete
//                             </DropdownMenu.Item>
//                           </DropdownMenu.Content>
//                         </DropdownMenu.Root>
//                       </div>

//                       {/* Middle content */}
//                       <div className="mt-2 flex flex-col gap-1">
//                         <p className="text-sm text-muted-foreground line-clamp-2">
//                           {job.description}
//                         </p>
//                         {job.proposed_price && (
//                           <p className="text-sm font-medium">
//                             Budget: ${job.proposed_price}
//                           </p>
//                         )}
//                         {job.location_address && (
//                           <p className="text-sm text-muted-foreground flex items-center gap-1">
//                             <MapPin className="w-4 h-4" />
//                             {job.location_address}
//                           </p>
//                         )}

//                         {/* View More button for images */}
//                         {job.images?.length > 0 && (
//                           <Button
//                             size="sm"
//                             variant="outline"
//                             onClick={() =>
//                               setExpandedJobId(isExpanded ? null : job.id)
//                             }
//                             className="w-fit mt-1"
//                           >
//                             {isExpanded ? "Hide Images" : "View More"}
//                           </Button>
//                         )}

//                         {/* Images */}
//                         {isExpanded && job.images?.length > 0 && (
//                           <div className="flex gap-2 flex-wrap mt-2">
//                             {job.images.map((url, i) => (
//                               <img
//                                 key={i}
//                                 src={url}
//                                 alt={`job-img-${i}`}
//                                 className="h-16 w-16 sm:h-20 sm:w-20 object-cover rounded-md border"
//                               />
//                             ))}
//                           </div>
//                         )}
//                       </div>

//                       {/* Bottom - View Bids */}
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => setSelectedJobId(job.id)}
//                         className="mt-4 w-full"
//                       >
//                         View Bids
//                       </Button>
//                     </CardHeader>
//                   </Card>
//                 );
//               })}

//             </div>
//           )}
//         </TabsContent>
//       </Tabs>

//       {/* Bid List Modal */}
//       {selectedJobId && (
//         <Dialog.Root
//           open={!!selectedJobId}
//           onOpenChange={(open) => !open && setSelectedJobId(null)}
//         >
//           <Dialog.Overlay className="fixed inset-0 bg-black/50" />
//           <Dialog.Content className="fixed top-1/2 left-1/2 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-xl max-h-[80vh] overflow-y-auto">
//             <Dialog.Title className="text-xl font-bold mb-4">Bids for Job</Dialog.Title>
//             <BidList
//               jobId={selectedJobId}
//               jobOwnerId={user?.id || ""}
//               onBidStatusChange={() => {
//                 if (user) {
//                   supabase
//                     .from("jobs")
//                     .select("*")
//                     .eq("client_id", user.id)
//                     .order("created_at", { ascending: false })
//                     .then(({ data }) => {
//                       if (data) setJobs(data);
//                     });
//                 }
//               }}
//             />
//             <div className="mt-4 flex justify-end">
//               <Button variant="outline" onClick={() => setSelectedJobId(null)}>
//                 Close
//               </Button>
//             </div>
//           </Dialog.Content>
//         </Dialog.Root>
//       )}

//       {/* Review Form */}
//       {showReviewForm && reviewJobId && reviewRevieweeId && (
//         <ReviewForm
//           jobId={reviewJobId}
//           revieweeId={reviewRevieweeId}
//           onClose={() => {
//             setShowReviewForm(false);
//             setReviewJobId(null);
//             setReviewRevieweeId(null);
//           }}
//           onSuccess={async () => {
//             const success = await markJobAsCompleted(reviewJobId);
//             if (success) {
//               setJobs((prev) =>
//                 prev.map((job) =>
//                   job.id === reviewJobId ? { ...job, status: "completed" } : job
//                 )
//               );
//             }
//           }}
//         />
//       )}
//     </div>
//   );
// };

// export default MyJobs;
