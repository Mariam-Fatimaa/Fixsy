import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuthContext } from "@/contexts/AuthContext";
import { Loader2, Plus, Edit, Trash2, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as Dialog from "@radix-ui/react-dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";

// Define allowed categories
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
}

const MyJobs = () => {
  const { user } = useAuthContext();
  const { toast } = useToast();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);
  const [editJob, setEditJob] = useState<Job | null>(null);
  const [updating, setUpdating] = useState(false);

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

  // Delete a job
  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("jobs").delete().eq("id", id);
    if (error) {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setJobs((prev) => prev.filter((job) => job.id !== id));
      toast({
        title: "Job deleted",
        description: "The job has been removed successfully.",
      });
    }
    setDeleteJobId(null);
  };

  // Update a job
  const handleUpdate = async () => {
    if (!editJob) return;

    if (!editJob.category) {
      toast({
        title: "Validation error",
        description: "Please select a valid category",
        variant: "destructive",
      });
      return;
    }

    setUpdating(true);

    const { error, data } = await supabase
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

    if (error) {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    } else if (data && data.length > 0) {
      setJobs((prev) =>
        prev.map((job) =>
          job.id === editJob.id ? { ...job, ...data[0] } : job
        )
      );
      toast({ title: "Job updated", description: "Changes have been saved." });
      setEditJob(null);
    }

    setUpdating(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl py-8 px-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Jobs</h1>
        <Button
          onClick={() => {
            window.location.href = "/post-job";
          }}
          className="bg-gradient-primary text-white hover:opacity-90"
        >
          <Plus className="w-4 h-4 mr-2" /> Post New Job
        </Button>
      </div>

      {/* Empty state */}
      {jobs.length === 0 ? (
        <div className="text-center py-20 border rounded-lg bg-muted/30">
          <h2 className="text-xl font-semibold mb-2">No jobs posted yet</h2>
          <p className="text-muted-foreground mb-6">
            Start by posting your first job and connect with local professionals.
          </p>
          <Button
            onClick={() => {
              window.location.href = "/post-job";
            }}
            className="bg-gradient-primary text-white hover:opacity-90"
          >
            <Plus className="w-4 h-4 mr-2" /> Post Your First Job
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => {
            const isExpanded = expandedJobId === job.id;
            return (
              <Card
                key={job.id}
                className="shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
              >
                <CardHeader>
                  <div className="flex justify-between items-start w-full">
                    {/* Left: Title + Category */}
                    <div className="flex flex-col min-w-0">
                      <CardTitle className="text-lg font-semibold truncate">
                        {job.title}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground truncate">
                        {job.category}
                      </p>
                    </div>

                    {/* Right: Buttons */}
                    <div className="flex flex-row gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditJob(job);
                        }}
                      >
                        <Edit className="w-4 h-4 mr-1" /> Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteJobId(job.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-1" /> Delete
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <p className={isExpanded ? "" : "line-clamp-3 mb-3"}>
                    {job.description}
                  </p>
                  {isExpanded && (
                    <>
                      {job.proposed_price && (
                        <p className="font-medium mb-2">
                          Budget: ${job.proposed_price}
                        </p>
                      )}
                      {job.location_address && (
                        <p className="text-sm text-muted-foreground mb-2">
                          Location: {job.location_address}
                        </p>
                      )}
                      {job.images?.length > 0 && (
                        <div className="flex gap-2 flex-wrap mb-2">
                          {job.images.map((url, i) => (
                            <img
                              key={i}
                              src={url}
                              alt={`job-img-${i}`}
                              className="h-20 w-20 object-cover rounded-md border"
                            />
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Modal */}
      <Dialog.Root open={!!editJob} onOpenChange={(open) => !open && setEditJob(null)}>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 
      bg-white p-6 rounded-2xl shadow-xl overflow-auto max-h-[90vh]"
        >
          {editJob && (
            <form className="space-y-6">
              {/* Header with Title + Buttons */}
              <div className="flex justify-between items-center mb-6">
                <Dialog.Title className="text-2xl font-bold">Edit Job</Dialog.Title>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditJob(null)}
                    disabled={updating}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleUpdate}
                    disabled={updating}
                    className="bg-gradient-primary text-white hover:opacity-90"
                  >
                    {updating ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      "Update"
                    )}
                  </Button>
                </div>
              </div>

              {/* Job Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  value={editJob.title}
                  onChange={(e) => setEditJob({ ...editJob, title: e.target.value })}
                  required
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select
                  value={editJob.category}
                  onValueChange={(val) => setEditJob({ ...editJob, category: val as Category })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "cleaning",
                      "plumbing",
                      "electrical",
                      "handyman",
                      "hvac",
                      "painting",
                      "assembly",
                      "yard_work",
                      "moving",
                      "other",
                    ].map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  rows={4}
                  value={editJob.description}
                  onChange={(e) => setEditJob({ ...editJob, description: e.target.value })}
                  required
                />
              </div>

              {/* Price */}
              <div className="space-y-2">
                <Label htmlFor="price">Proposed Budget</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={editJob.proposed_price || ""}
                  onChange={(e) =>
                    setEditJob({
                      ...editJob,
                      proposed_price: parseFloat(e.target.value) || null,
                    })
                  }
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="location"
                    className="pl-10"
                    value={editJob.location_address || ""}
                    onChange={(e) =>
                      setEditJob({ ...editJob, location_address: e.target.value })
                    }
                  />
                </div>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Root>

      {/* Delete Confirmation Modal */}
      <Dialog.Root open={!!deleteJobId} onOpenChange={(open) => !open && setDeleteJobId(null)}>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-96 -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg">
          <Dialog.Title className="text-lg font-bold mb-4">Confirm Delete</Dialog.Title>
          <Dialog.Description className="mb-4">
            Are you sure you want to delete this job? This action cannot be undone.
          </Dialog.Description>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteJobId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => deleteJobId && handleDelete(deleteJobId)}>
              Delete
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  );
};

export default MyJobs;
