import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ChevronLeft, MapPin, Calendar, Building2, Clock, MessageSquare, Image } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow, format } from "date-fns";
import { Loader2 } from "lucide-react";

const STATUS_STEPS = ["pending", "assigned", "in_progress", "resolved"];

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: "Pending", color: "text-amber-700", bg: "bg-amber-100" },
  assigned: { label: "Assigned", color: "text-blue-700", bg: "bg-blue-100" },
  in_progress: { label: "In Progress", color: "text-purple-700", bg: "bg-purple-100" },
  resolved: { label: "Resolved", color: "text-green-700", bg: "bg-green-100" },
  closed: { label: "Closed", color: "text-gray-600", bg: "bg-gray-100" },
};

const CATEGORY_CONFIG: Record<string, { icon: string; label: string }> = {
  pothole: { icon: "🕳️", label: "Pothole" },
  garbage: { icon: "🗑️", label: "Garbage" },
  streetlight: { icon: "💡", label: "Streetlight" },
  water: { icon: "💧", label: "Water Leakage" },
  drainage: { icon: "🌊", label: "Drainage" },
};

const DEPT_CONFIG: Record<string, string> = {
  road: "Road Department",
  sanitation: "Sanitation Department",
  electrical: "Electrical Department",
  water: "Water Department",
};

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaint();
    const channel = supabase
      .channel(`complaint-${id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "complaints", filter: `id=eq.${id}` }, (payload) => {
        setComplaint(payload.new);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [id]);

  const fetchComplaint = async () => {
    const { data } = await supabase.from("complaints").select("*").eq("id", id).single();
    setComplaint(data);
    setLoading(false);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  if (!complaint) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-muted-foreground">Complaint not found</p>
    </div>
  );

  const cat = CATEGORY_CONFIG[complaint.category] || { icon: "📋", label: complaint.category };
  const statusCfg = STATUS_CONFIG[complaint.status] || STATUS_CONFIG.pending;
  const currentStep = STATUS_STEPS.indexOf(complaint.status);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="page-header px-4 pt-12 pb-6 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">{cat.icon}</span>
            <h1 className="text-lg font-bold font-display text-white truncate">{complaint.title}</h1>
          </div>
          <p className="text-sm text-white/70 mt-0.5">{cat.label} · {complaint.department ? DEPT_CONFIG[complaint.department] : "Unassigned"}</p>
        </div>
      </div>

      <div className="px-4 -mt-2 pt-4 space-y-4">
        {/* Status Progress */}
        <div className="civic-card p-4">
          <h3 className="text-sm font-semibold text-foreground mb-4">Complaint Status</h3>
          <div className="flex items-center justify-between">
            {STATUS_STEPS.map((step, idx) => {
              const isCompleted = currentStep > idx;
              const isCurrent = currentStep === idx || (complaint.status === "closed" && idx === STATUS_STEPS.length - 1);
              const cfg = STATUS_CONFIG[step];
              return (
                <div key={step} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCompleted ? "bg-green-500 text-white" :
                      isCurrent ? `${cfg.bg} ${cfg.color} ring-2 ring-current` :
                      "bg-muted text-muted-foreground"
                    }`}>
                      {isCompleted ? "✓" : idx + 1}
                    </div>
                    <span className={`text-[9px] mt-1 font-medium text-center ${isCurrent ? cfg.color : "text-muted-foreground"}`}>
                      {cfg.label}
                    </span>
                  </div>
                  {idx < STATUS_STEPS.length - 1 && (
                    <div className={`flex-1 h-1 mx-1 rounded-full ${isCompleted ? "bg-green-500" : "bg-muted"}`} />
                  )}
                </div>
              );
            })}
          </div>

          <div className={`mt-4 px-3 py-2 rounded-lg ${statusCfg.bg} flex items-center gap-2`}>
            <span className={`text-sm font-semibold ${statusCfg.color}`}>
              Current Status: {statusCfg.label}
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="civic-card p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Details</h3>
          <p className="text-sm text-muted-foreground">{complaint.description}</p>

          {complaint.address && (
            <div className="flex items-start gap-2 pt-2 border-t border-border">
              <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">{complaint.address}</p>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <Calendar className="w-4 h-4 text-primary" />
            <p className="text-sm text-foreground">
              Submitted {format(new Date(complaint.created_at), "MMM d, yyyy")}
            </p>
          </div>

          {complaint.department && (
            <div className="flex items-center gap-2 pt-2 border-t border-border">
              <Building2 className="w-4 h-4 text-primary" />
              <p className="text-sm text-foreground">{DEPT_CONFIG[complaint.department] || complaint.department}</p>
            </div>
          )}
        </div>

        {/* Admin notes */}
        {complaint.admin_notes && (
          <div className="civic-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Admin Notes</h3>
            </div>
            <p className="text-sm text-muted-foreground">{complaint.admin_notes}</p>
          </div>
        )}

        {/* Image */}
        {complaint.image_url && (
          <div className="civic-card overflow-hidden">
            <div className="flex items-center gap-2 p-4 pb-2">
              <Image className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Photo Evidence</h3>
            </div>
            <img src={complaint.image_url} alt="Complaint" className="w-full h-56 object-cover" />
          </div>
        )}

        {/* Ticket ID */}
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Ticket ID: <span className="font-mono font-medium text-foreground">{complaint.id.slice(0, 8).toUpperCase()}</span></p>
          <p className="text-xs text-muted-foreground mt-0.5">Last updated {formatDistanceToNow(new Date(complaint.updated_at), { addSuffix: true })}</p>
        </div>
      </div>
    </div>
  );
}
