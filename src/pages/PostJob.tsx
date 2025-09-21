import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { TablesInsert } from "@/integrations/supabase/types";
import { useNavigate, useLocation, Link, Location } from "react-router-dom";
import { Camera, Upload, MapPin, X, Loader2, ChevronRight } from "lucide-react";
import { useAuthContext } from "@/contexts/AuthContext";

const categories = [
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'handyman', label: 'Handyman' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'painting', label: 'Painting' },
  { value: 'assembly', label: 'Assembly' },
  { value: 'yard_work', label: 'Yard Work' },
  { value: 'moving', label: 'Moving' },
  { value: 'other', label: 'Other' }
];

interface JobFormData {
  title: string;
  description: string;
  category: string;
  proposedPrice: string;
  locationAddress: string;
  images: File[];
}

const PostJob = () => {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isUsingCamera, setIsUsingCamera] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [formData, setFormData] = useState<JobFormData>({
    title: "",
    description: "",
    category: "",
    proposedPrice: "",
    locationAddress: "",
    images: []
  });

  // ✅ Read breadcrumbs from location.state
  const location = useLocation() as Location & { state?: { breadcrumbs?: string[] } };
  const breadcrumbs = location.state?.breadcrumbs || ["Home"];

  const handleInputChange = (field: keyof JobFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      setStream(mediaStream);
      setIsUsingCamera(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsUsingCamera(false);
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
            setFormData(prev => ({
              ...prev,
              images: [...prev.images, file]
            }));
          }
        }, 'image/jpeg', 0.8);
      }
    }
    stopCamera();
  }, [stopCamera]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...imageFiles]
    }));
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const uploadImages = async (jobId: string): Promise<string[]> => {
    const uploadedUrls: string[] = [];

    for (let i = 0; i < formData.images.length; i++) {
      const file = formData.images[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${jobId}/${Date.now()}-${i}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('job-images')
        .upload(fileName, file);

      if (error) {
        throw error;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('job-images')
        .getPublicUrl(fileName);

      uploadedUrls.push(publicUrl);
    }

    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.category) {
      toast({
        title: "Missing Fields",
        description: "Please fill out all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const jobData: TablesInsert<'jobs'> = {
        client_id: user.id,
        title: formData.title,
        description: formData.description,
        category: formData.category as TablesInsert<'jobs'>['category'],
        proposed_price: formData.proposedPrice ? parseFloat(formData.proposedPrice) : null,
        location_address: formData.locationAddress || null,
        images: [],
      };

      const { data, error } = await supabase
        .from("jobs")
        .insert([jobData])
        .select();

      if (error) throw error;

      const job = data?.[0];

      let imageUrls: string[] = [];
      if (formData.images.length > 0 && job) {
        imageUrls = await uploadImages(job.id);

        const { error: updateError } = await supabase
          .from("jobs")
          .update({ images: imageUrls })
          .eq("id", job.id);

        if (updateError) throw updateError;
      }

      toast({
        title: "Job Posted Successfully!",
        description: "Your job has been posted and is now visible to professionals.",
      });

      navigate("/my-jobs");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast({
        title: "Error Posting Job",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    navigate("/auth");
    return null;
  }

  // ✅ Last route for Cancel button
  const lastRoute = breadcrumbs[breadcrumbs.length - 1] || "/";
  const lastRoutePath = lastRoute === "Home" ? "/" : `/${lastRoute.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container mx-auto max-w-2xl">

        {/* ✅ Breadcrumb */}
        <div className="mb-6 text-sm text-muted-foreground flex items-center gap-1">
          {breadcrumbs.map((crumb, i) => (
            <div key={i} className="flex items-center gap-1">
              <Link
                to={crumb === "Home" ? "/" : `/${crumb.toLowerCase().replace(/\s+/g, "-")}`}
                className="hover:underline"
              >
                {crumb}
              </Link>
              <ChevronRight className="h-4 w-4" />
            </div>
          ))}
          <span>Post Job</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Post a New Job</CardTitle>
            <CardDescription>
              Describe your project and find the right professional for the job
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Job Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Fix leaking kitchen faucet"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Provide detailed information about the job..."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={4}
                  required
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label>Category *</Label>
                <Select onValueChange={(value) => handleInputChange('category', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Proposed Price */}
              <div className="space-y-2">
                <Label htmlFor="price">Proposed Budget (Optional)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.proposedPrice}
                  onChange={(e) => handleInputChange('proposedPrice', e.target.value)}
                />
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="location"
                    placeholder="Enter your address"
                    className="pl-10"
                    value={formData.locationAddress}
                    onChange={(e) => handleInputChange('locationAddress', e.target.value)}
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div className="space-y-4">
                <Label>Photos (Optional)</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={startCamera}
                    disabled={isUsingCamera}
                  >
                    <Camera className="mr-2 h-4 w-4" /> Take Photo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" /> Upload Images
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {isUsingCamera && (
                  <div className="space-y-2">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full max-w-sm rounded-lg border"
                    />
                    <div className="flex gap-2">
                      <Button type="button" onClick={capturePhoto}>Capture Photo</Button>
                      <Button type="button" variant="outline" onClick={stopCamera}>Cancel</Button>
                    </div>
                  </div>
                )}

                <canvas ref={canvasRef} className="hidden" />

                {formData.images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {formData.images.map((file, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeImage(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Cancel & Post buttons */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(lastRoutePath)}
                  disabled={isLoading}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-primary text-white hover:opacity-90"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Posting Job...
                    </>
                  ) : "Post Job"}
                </Button>
              </div>

            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PostJob;
