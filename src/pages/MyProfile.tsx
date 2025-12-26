import { useAuthContext } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Star, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

interface Profile {
  full_name: string;
  phone?: string;
  avatar_url?: string;
  is_professional?: boolean;
  average_rating?: number;
  total_reviews?: number;
}

const MyProfile = () => {
  const { user, signOut } = useAuthContext();
  const { toast } = useToast();

  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    phone: "",
    avatar_url: "",
    is_professional: false,
    average_rating: 0,
    total_reviews: 0,
  });

  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Fetch profile
  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (error && error.code !== "PGRST116") throw error; // ignore row not found for first time
        if (data) {
          setProfile(data);
        } else {
          // create empty profile row if not exists (RLS-safe)
          await supabase.from("profiles").insert({ id: user.id });
        }
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  // Update profile
  const handleUpdate = async () => {
    if (!user) return;

    try {
      // Ensure 'id' is included in the object sent to upsert, as required by supabase
      const upsertProfile = { ...profile, id: user.id };
      const { error } = await supabase
        .from("profiles")
        .upsert(upsertProfile, { onConflict: "id" }); // upsert instead of update to avoid missing row
      if (error) throw error;
      toast({ title: "Success", description: "Profile updated!" });
    } catch (err: any) {
      toast({ title: "Error", description: "Failed to update profile", variant: "destructive" });
    }
  };

  // Upload avatar
  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setUploading(true);

    const fileExt = file.name.split(".").pop();
    const fileName = `${user?.id}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    try {
      // Upload file
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: publicData } = supabase.storage.from("avatars").getPublicUrl(filePath);
      const publicUrl = publicData.publicUrl;

      // Update profile with avatar URL (upsert)
      const { error: updateError } = await supabase
        .from("profiles")
        .upsert({ id: user?.id, avatar_url: publicUrl }, { onConflict: "id" });
      if (updateError) throw updateError;

      setProfile({ ...profile, avatar_url: publicUrl });
      toast({ title: "Success", description: "Avatar uploaded!" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  // Delete account
  const handleDeleteUser = async () => {
    if (!user) return;

    setIsDeleting(true);
    try {
      await supabase.auth.admin.deleteUser(user.id);
      await signOut();
      toast({ title: "Deleted", description: "Your account has been permanently deleted." });
      window.location.href = "/";
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading profile...</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold">Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-6 items-center">
              <div className="relative">
                <img
                  src={profile.avatar_url || "/default-avatar.png"}
                  alt="Avatar"
                  className="w-32 h-32 rounded-full object-cover border border-gray-300"
                />
                <label className="absolute bottom-0 right-0 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-2 cursor-pointer">
                  <Upload className="w-5 h-5" />
                  <input type="file" className="hidden" onChange={handleUploadAvatar} />
                </label>
              </div>

              <div className="flex-1 space-y-4 w-full">
                <Input
                  placeholder="Full Name"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                />
                <Input
                  placeholder="Phone"
                  value={profile.phone || ""}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
                <div className="flex items-center gap-2">
                  <Switch
                    checked={profile.is_professional}
                    onCheckedChange={(val) => setProfile({ ...profile, is_professional: val })}
                  />
                  <span className="text-sm">Professional Worker</span>
                </div>
                <div className="flex flex-wrap gap-4">
                  <Button onClick={handleUpdate} className="bg-blue-500 hover:bg-blue-600 text-white">
                    Update Profile
                  </Button>
                  <Button onClick={handleDeleteUser} className="bg-red-500 hover:bg-red-600 text-white" disabled={isDeleting}>
                    {isDeleting ? "Deleting..." : "Delete Account"}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-8">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                  <span className="text-3xl font-bold">{profile.average_rating?.toFixed(1)}</span>
                </div>
                <p className="text-sm text-muted-foreground">Average Rating</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold mb-1">{profile.total_reviews}</div>
                <p className="text-sm text-muted-foreground">Total Reviews</p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default MyProfile;
