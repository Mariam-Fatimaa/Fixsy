import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Loader2, Plus, Edit, Trash2, Camera, Upload, MapPin, X, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";

type Category =
    | "cleaning" | "plumbing" | "electrical" | "handyman"
    | "hvac" | "painting" | "assembly" | "yard_work"
    | "moving" | "other";

const categories: { value: Category; label: string }[] = [
    { value: "cleaning", label: "Cleaning" },
    { value: "plumbing", label: "Plumbing" },
    { value: "electrical", label: "Electrical" },
    { value: "handyman", label: "Handyman" },
    { value: "hvac", label: "HVAC" },
    { value: "painting", label: "Painting" },
    { value: "assembly", label: "Assembly" },
    { value: "yard_work", label: "Yard Work" },
    { value: "moving", label: "Moving" },
    { value: "other", label: "Other" },
];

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

interface JobFormData {
    title: string;
    description: string;
    category: Category;
    proposedPrice: string;
    locationAddress: string;
    images: File[];
}

const MyJobs = () => {
    const { user } = useAuthContext();
    const { toast } = useToast();
    const navigate = useNavigate();

    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
    const [deleteJobId, setDeleteJobId] = useState<string | null>(null);
    const [editingJob, setEditingJob] = useState<Job | null>(null);
    const [editFormData, setEditFormData] = useState<JobFormData>({
        title: "",
        description: "",
        category: "cleaning",
        proposedPrice: "",
        locationAddress: "",
        images: []
    });
    const [isEditLoading, setIsEditLoading] = useState(false);
    const [isUsingCamera, setIsUsingCamera] = useState(false);
    const [stream, setStream] = useState<MediaStream | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Fetch Jobs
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
                toast({ title: "Error fetching jobs", description: error.message, variant: "destructive" });
            } else {
                setJobs(data || []);
            }
            setLoading(false);
        };

        fetchJobs();
    }, [user, toast]);

    // Delete Job
    const handleDelete = async (id: string) => {
        const { error } = await supabase.from("jobs").delete().eq("id", id);

        if (error) {
            toast({ title: "Delete failed", description: error.message, variant: "destructive" });
        } else {
            setJobs(prev => prev.filter(job => job.id !== id));
            toast({ title: "Job deleted", description: "The job has been removed successfully." });
        }
        setDeleteJobId(null);
    };

    // Edit Job Modal Handlers
    const openEditModal = (job: Job) => {
        setEditingJob(job);
        setEditFormData({
            title: job.title,
            description: job.description,
            category: job.category,
            proposedPrice: job.proposed_price?.toString() || "",
            locationAddress: job.location_address || "",
            images: []
        });
    };

    const handleEditChange = (field: keyof JobFormData, value: string) => {
        setEditFormData(prev => ({ ...prev, [field]: value }));
    };

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            setStream(mediaStream);
            setIsUsingCamera(true);
            if (videoRef.current) videoRef.current.srcObject = mediaStream;
        } catch {
            toast({ title: "Camera Error", description: "Cannot access camera.", variant: "destructive" });
        }
    };

    const stopCamera = useCallback(() => {
        if (stream) stream.getTracks().forEach(track => track.stop());
        setStream(null);
        setIsUsingCamera(false);
    }, [stream]);

    const capturePhoto = useCallback(() => {
        if (!videoRef.current || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const video = videoRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        canvas.toBlob(blob => {
            if (blob) {
                const file = new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
                setEditFormData(prev => ({ ...prev, images: [...prev.images, file] }));
            }
        }, "image/jpeg", 0.8);

        stopCamera();
    }, [stopCamera]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        setEditFormData(prev => ({ ...prev, images: [...prev.images, ...files.filter(f => f.type.startsWith("image/"))] }));
    };

    const removeImage = (index: number) => {
        setEditFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
    };

    const uploadImages = async (jobId: string) => {
        const urls: string[] = [];
        for (let i = 0; i < editFormData.images.length; i++) {
            const file = editFormData.images[i];
            const ext = file.name.split(".").pop();
            const name = `${user.id}/${jobId}/${Date.now()}-${i}.${ext}`;
            const { error } = await supabase.storage.from("job-images").upload(name, file);
            if (error) throw error;
            const { data: { publicUrl } } = supabase.storage.from("job-images").getPublicUrl(name);
            urls.push(publicUrl);
        }
        return urls;
    };

    const handleEditSubmit = async () => {
        if (!editingJob || !editFormData.title || !editFormData.description || !editFormData.category) {
            toast({ title: "Missing Fields", description: "Fill required fields.", variant: "destructive" });
            return;
        }

        setIsEditLoading(true);
        try {
            await supabase.from("jobs").update({
                title: editFormData.title,
                description: editFormData.description,
                category: editFormData.category,
                proposed_price: editFormData.proposedPrice ? parseFloat(editFormData.proposedPrice) : null,
                location_address: editFormData.locationAddress || null
            }).eq("id", editingJob.id);

            if (editFormData.images.length > 0) {
                const urls = await uploadImages(editingJob.id);
                await supabase.from("jobs").update({ images: urls }).eq("id", editingJob.id);
            }

            setJobs(prev =>
                prev.map(job =>
                    job.id === editingJob.id
                        ? {
                            ...job,
                            title: editFormData.title,
                            description: editFormData.description,
                            category: editFormData.category,
                            proposed_price: editFormData.proposedPrice ? parseFloat(editFormData.proposedPrice) : null,
                            location_address: editFormData.locationAddress,
                            // For now we keep images as-is; you can update them after uploading new URLs
                        }
                        : job
                )
            );
            toast({ title: "Job Updated", description: "Your job has been updated." });
            setEditingJob(null);
        } catch (err: any) {
            toast({ title: "Error", description: err.message, variant: "destructive" });
        } finally {
            setIsEditLoading(false);
        }
    };

    if (loading) return <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
    if (!user) return null;

    return (
        <div className="container mx-auto max-w-6xl py-8 px-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">My Jobs</h1>
                <Button onClick={() => navigate("/post-job")} className="bg-gradient-primary text-white hover:opacity-90">
                    <Plus className="w-4 h-4 mr-2" /> Post New Job
                </Button>
            </div>

            {jobs.length === 0 ? (
                <div className="text-center py-20 border rounded-lg bg-muted/30">
                    <h2 className="text-xl font-semibold mb-2">No jobs posted yet</h2>
                    <p className="text-muted-foreground mb-6">Start by posting your first job and connect with local professionals.</p>
                    <Button onClick={() => navigate("/post-job")} className="bg-gradient-primary text-white hover:opacity-90">
                        <Plus className="w-4 h-4 mr-2" /> Post Your First Job
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {jobs.map(job => {
                        const isExpanded = expandedJobId === job.id;
                        return (
                            <Card key={job.id} className="shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => setExpandedJobId(isExpanded ? null : job.id)}>
                                <CardHeader className="flex flex-row justify-between items-start">
                                    <div>
                                        <CardTitle className="text-lg font-semibold">{job.title}</CardTitle>
                                        <p className="text-sm text-muted-foreground">{job.category}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" onClick={e => { e.stopPropagation(); openEditModal(job); }}>
                                            <Edit className="w-4 h-4 mr-1" /> Edit
                                        </Button>
                                        <Button variant="destructive" size="sm" onClick={e => { e.stopPropagation(); setDeleteJobId(job.id); }}>
                                            <Trash2 className="w-4 h-4 mr-1" /> Delete
                                        </Button>
                                    </div>
                                </CardHeader>

                                <CardContent>
                                    <p className={isExpanded ? "" : "line-clamp-3 mb-3"}>{job.description}</p>
                                    {isExpanded && (
                                        <>
                                            {job.proposed_price && <p className="font-medium mb-2">Budget: ${job.proposed_price}</p>}
                                            {job.location_address && <p className="text-sm text-muted-foreground mb-2">Location: {job.location_address}</p>}
                                            {job.images?.length > 0 && (
                                                <div className="flex gap-2 flex-wrap mb-2">
                                                    {job.images.map((url, i) => (
                                                        <img key={i} src={url} alt={`job-img-${i}`} className="h-20 w-20 object-cover rounded-md border" />
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    )}
                                    <div className="flex justify-end mt-2">{isExpanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}</div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Delete Modal */}
            <Dialog.Root open={!!deleteJobId} onOpenChange={open => !open && setDeleteJobId(null)}>
                <Dialog.Overlay className="fixed inset-0 bg-black/50" />
                <Dialog.Content className="fixed top-1/2 left-1/2 w-96 -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg">
                    <Dialog.Title className="text-lg font-bold mb-4">Confirm Delete</Dialog.Title>
                    <Dialog.Description className="mb-4">Are you sure you want to delete this job? This action cannot be undone.</Dialog.Description>
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setDeleteJobId(null)}>Cancel</Button>
                        <Button variant="destructive" onClick={() => deleteJobId && handleDelete(deleteJobId)}>Delete</Button>
                    </div>
                </Dialog.Content>
            </Dialog.Root>

            {/* Edit Modal */}
            <Dialog.Root open={!!editingJob} onOpenChange={open => !open && setEditingJob(null)}>
                <Dialog.Overlay className="fixed inset-0 bg-black/50" />
                <Dialog.Content className="fixed top-1/2 left-1/2 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg overflow-auto max-h-[90vh]">
                    <Dialog.Title className="text-2xl font-bold mb-2">Edit Job</Dialog.Title>
                    <form className="space-y-6">
                        {/* Title */}
                        <div className="space-y-2">
                            <Label htmlFor="title">Job Title *</Label>
                            <Input id="title" value={editFormData.title} onChange={e => handleEditChange("title", e.target.value)} required />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Label htmlFor="description">Description *</Label>
                            <Textarea id="description" rows={4} value={editFormData.description} onChange={e => handleEditChange("description", e.target.value)} required />
                        </div>

                        {/* Category */}
                        <div className="space-y-2">
                            <Label>Category *</Label>
                            <Select value={editFormData.category} onValueChange={v => handleEditChange("category", v as Category)}>
                                <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                                <SelectContent>{categories.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>

                        {/* Budget */}
                        <div className="space-y-2">
                            <Label htmlFor="price">Proposed Budget</Label>
                            <Input id="price" type="number" min="0" step="0.01" value={editFormData.proposedPrice} onChange={e => handleEditChange("proposedPrice", e.target.value)} />
                        </div>

                        {/* Location */}
                        <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input id="location" className="pl-10" value={editFormData.locationAddress} onChange={e => handleEditChange("locationAddress", e.target.value)} />
                            </div>
                        </div>

                        {/* Images */}
                        <div className="space-y-4">
                            <Label>Photos (Optional)</Label>
                            <div className="flex gap-2">
                                <Button type="button" variant="outline" onClick={startCamera} disabled={isUsingCamera}><Camera className="mr-2 h-4 w-4" /> Take Photo</Button>
                                <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}><Upload className="mr-2 h-4 w-4" /> Upload Images</Button>
                                <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleFileUpload} />
                            </div>

                            {isUsingCamera && (
                                <div className="space-y-2">
                                    <video ref={videoRef} autoPlay playsInline className="w-full max-w-sm rounded-lg border" />
                                    <div className="flex gap-2">
                                        <Button type="button" onClick={capturePhoto}>Capture Photo</Button>
                                        <Button type="button" variant="outline" onClick={stopCamera}>Cancel</Button>
                                    </div>
                                </div>
                            )}

                            <canvas ref={canvasRef} className="hidden" />

                            {editFormData.images.length > 0 && (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {editFormData.images.map((file, i) => (
                                        <div key={i} className="relative group">
                                            <img src={URL.createObjectURL(file)} alt={`Upload ${i}`} className="w-full h-24 object-cover rounded-lg border" />
                                            <Button type="button" variant="destructive" size="sm"
                                                className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => removeImage(i)}
                                            ><X className="h-3 w-3" /></Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4 mt-4">
                            <Button type="button" variant="outline" className="flex-1" onClick={() => setEditingJob(null)} disabled={isEditLoading}>Cancel</Button>
                            <Button type="button" className="flex-1" onClick={handleEditSubmit} disabled={isEditLoading}>
                                {isEditLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Update Job"}
                            </Button>
                        </div>
                    </form>
                </Dialog.Content>
            </Dialog.Root>
        </div>
    );
};

export default MyJobs;
