import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  MapPin, Camera, Loader2, ChevronLeft, X, CheckCircle2
} from "lucide-react";

const CATEGORIES = [
  { id: "pothole", label: "Pothole", icon: "🕳️", color: "bg-orange-100 border-orange-300 text-orange-800", dept: "Road Dept" },
  { id: "garbage", label: "Garbage", icon: "🗑️", color: "bg-green-100 border-green-300 text-green-800", dept: "Sanitation" },
  { id: "streetlight", label: "Streetlight", icon: "💡", color: "bg-yellow-100 border-yellow-300 text-yellow-800", dept: "Electrical" },
  { id: "water", label: "Water", icon: "💧", color: "bg-blue-100 border-blue-300 text-blue-800", dept: "Water Dept" },
  { id: "drainage", label: "Drainage", icon: "🌊", color: "bg-purple-100 border-purple-300 text-purple-800", dept: "Water Dept" },
];

export default function NewComplaintPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: "Error", description: "Geolocation not supported", variant: "destructive" });
      return;
    }
    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        // Try to reverse geocode using nominatim
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`
          );
          const data = await res.json();
          setAddress(data.display_name || `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        } catch {
          setAddress(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        }
        setGettingLocation(false);
      },
      () => {
        toast({ title: "Error", description: "Could not get your location", variant: "destructive" });
        setGettingLocation(false);
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) {
      toast({ title: "Select a category", description: "Please choose the type of issue", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      let image_url: string | null = null;

      if (imageFile && user) {
        const filePath = `${user.id}/${Date.now()}-${imageFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from("complaint-images")
          .upload(filePath, imageFile);
        if (!uploadError) {
          const { data: urlData } = supabase.storage.from("complaint-images").getPublicUrl(filePath);
          image_url = urlData.publicUrl;
        }
      }

      const { error } = await supabase.from("complaints").insert({
        user_id: user!.id,
        title,
        description,
        category: category as any,
        image_url,
        address,
        latitude,
        longitude,
      });

      if (error) throw error;
      setSubmitted(true);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 text-center animate-fade-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold font-display text-foreground mb-2">Complaint Submitted!</h2>
        <p className="text-muted-foreground mb-2">Your complaint has been registered and automatically routed to the appropriate department.</p>
        <p className="text-xs text-muted-foreground mb-8">You'll receive notifications when the status changes.</p>
        <div className="flex gap-3 w-full max-w-xs">
          <Button variant="outline" className="flex-1" onClick={() => navigate("/my-complaints")}>
            View Tickets
          </Button>
          <Button className="flex-1 bg-primary" onClick={() => { setSubmitted(false); setTitle(""); setDescription(""); setCategory(""); setImageFile(null); setImagePreview(null); setAddress(""); setLatitude(null); setLongitude(null); }}>
            New Complaint
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="page-header px-4 pt-12 pb-6 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <div>
          <h1 className="text-xl font-bold font-display text-white">Report an Issue</h1>
          <p className="text-sm text-white/70">Help improve your community</p>
        </div>
      </div>

      <div className="px-4 -mt-2 pt-6 space-y-6">
        {/* Category Selector */}
        <div>
          <Label className="text-sm font-semibold text-foreground mb-3 block">Issue Category *</Label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                  category === cat.id
                    ? "border-primary bg-primary/10 shadow-civic"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-xs font-medium text-foreground">{cat.label}</span>
                {category === cat.id && (
                  <span className="text-[10px] text-primary font-semibold">{cat.dept}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <Label className="text-sm font-semibold text-foreground mb-1.5 block">Issue Title *</Label>
          <Input
            placeholder="e.g. Large pothole on Main Street"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="h-12 bg-card"
            required
          />
        </div>

        {/* Description */}
        <div>
          <Label className="text-sm font-semibold text-foreground mb-1.5 block">Description *</Label>
          <Textarea
            placeholder="Describe the issue in detail..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="bg-card min-h-[100px] resize-none"
            required
          />
        </div>

        {/* Location */}
        <div>
          <Label className="text-sm font-semibold text-foreground mb-1.5 block">Location</Label>
          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              onClick={getLocation}
              disabled={gettingLocation}
              className="w-full h-11 gap-2 border-dashed"
            >
              {gettingLocation ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4 text-primary" />}
              {gettingLocation ? "Detecting location..." : latitude ? "Location detected ✓" : "Auto-detect GPS location"}
            </Button>
            {address && (
              <div className="flex items-start gap-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <p className="text-xs text-foreground">{address}</p>
              </div>
            )}
            <Input
              placeholder="Or enter address manually"
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="h-11 bg-card"
            />
          </div>
        </div>

        {/* Photo upload */}
        <div>
          <Label className="text-sm font-semibold text-foreground mb-1.5 block">Photo Evidence</Label>
          {imagePreview ? (
            <div className="relative rounded-xl overflow-hidden border border-border">
              <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
              <button
                onClick={() => { setImageFile(null); setImagePreview(null); }}
                className="absolute top-2 right-2 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-border rounded-xl cursor-pointer bg-card hover:bg-muted/50 transition-colors">
              <Camera className="w-8 h-8 text-muted-foreground mb-2" />
              <span className="text-sm text-muted-foreground">Tap to upload photo</span>
              <span className="text-xs text-muted-foreground mt-1">JPG, PNG up to 10MB</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
            </label>
          )}
        </div>

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={submitting || !title || !description || !category}
          className="w-full h-13 text-base font-semibold bg-primary rounded-xl"
        >
          {submitting ? (
            <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Submitting...</>
          ) : (
            "Submit Complaint"
          )}
        </Button>
      </div>
    </div>
  );
}
