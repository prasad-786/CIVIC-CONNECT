import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Bell, Plus, ChevronRight, MapPin, AlertTriangle, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ComplaintCard from "@/components/ComplaintCard";

const QUICK_ACTIONS = [
  { icon: "🕳️", label: "Pothole", category: "pothole" },
  { icon: "🗑️", label: "Garbage", category: "garbage" },
  { icon: "💡", label: "Streetlight", category: "streetlight" },
  { icon: "💧", label: "Water", category: "water" },
  { icon: "🌊", label: "Drainage", category: "drainage" },
];

export default function HomePage() {
  const { user, userRole, signOut } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (user) {
      fetchData();
      // Realtime subscriptions
      const notifChannel = supabase
        .channel("home-notifs")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, () => {
          fetchNotifications();
        })
        .subscribe();
      return () => { supabase.removeChannel(notifChannel); };
    }
  }, [user]);

  const fetchData = async () => {
    await Promise.all([fetchComplaints(), fetchNotifications(), fetchProfile()]);
    setLoading(false);
  };

  const fetchComplaints = async () => {
    const { data } = await supabase
      .from("complaints")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(3);
    setComplaints(data || []);
  };

  const fetchNotifications = async () => {
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user!.id)
      .eq("is_read", false);
    setNotifications(data || []);
  };

  const fetchProfile = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
    setProfile(data);
  };

  const firstName = profile?.full_name?.split(" ")[0] || "Citizen";
  const unreadCount = notifications.length;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="page-header px-4 pt-12 pb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-white/70 text-sm">Good day,</p>
            <h1 className="text-2xl font-bold font-display text-white">{firstName} 👋</h1>
          </div>
          <button
            onClick={() => navigate("/notifications")}
            className="relative w-11 h-11 rounded-full bg-white/20 flex items-center justify-center"
          >
            <Bell className="w-5 h-5 text-white" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-accent-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Report CTA */}
        <button
          onClick={() => navigate("/new-complaint")}
          className="w-full bg-white/15 backdrop-blur-sm border border-white/30 rounded-2xl p-4 flex items-center gap-3 hover:bg-white/25 transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center shrink-0">
            <Plus className="w-6 h-6 text-accent-foreground" />
          </div>
          <div className="text-left flex-1">
            <p className="font-semibold text-white text-sm">Report an Issue</p>
            <p className="text-white/60 text-xs mt-0.5">Tap to report a local problem</p>
          </div>
          <ChevronRight className="w-5 h-5 text-white/60" />
        </button>
      </div>

      <div className="px-4 -mt-2 pt-4 space-y-6">
        {/* Quick category buttons */}
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Quick Report</h2>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {QUICK_ACTIONS.map(action => (
              <button
                key={action.category}
                onClick={() => navigate("/new-complaint")}
                className="flex flex-col items-center gap-1.5 p-3 bg-card border border-border rounded-xl min-w-[68px] hover:border-primary/50 transition-all"
              >
                <span className="text-xl">{action.icon}</span>
                <span className="text-[10px] font-medium text-foreground whitespace-nowrap">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Clock, label: "Pending", count: complaints.filter(c => c.status === "pending").length, color: "text-amber-600", bg: "bg-amber-50" },
            { icon: AlertTriangle, label: "Active", count: complaints.filter(c => ["assigned", "in_progress"].includes(c.status)).length, color: "text-blue-600", bg: "bg-blue-50" },
            { icon: CheckCircle2, label: "Resolved", count: complaints.filter(c => c.status === "resolved").length, color: "text-green-600", bg: "bg-green-50" },
          ].map(stat => (
            <div key={stat.label} className={`civic-card p-3 text-center ${stat.bg}`}>
              <stat.icon className={`w-5 h-5 ${stat.color} mx-auto mb-1`} />
              <p className={`text-xl font-bold font-display ${stat.color}`}>{stat.count}</p>
              <p className="text-[10px] text-muted-foreground font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Recent complaints */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground">Recent Complaints</h2>
            <button onClick={() => navigate("/my-complaints")} className="text-xs text-primary font-semibold">
              View all →
            </button>
          </div>

          {complaints.length === 0 ? (
            <div className="civic-card p-6 text-center">
              <p className="text-2xl mb-2">📋</p>
              <p className="text-sm font-medium text-foreground">No complaints yet</p>
              <p className="text-xs text-muted-foreground mt-1">Report your first issue to get started</p>
              <Button size="sm" className="mt-3 bg-primary" onClick={() => navigate("/new-complaint")}>
                <Plus className="w-3.5 h-3.5 mr-1" /> Report Issue
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map(complaint => (
                <ComplaintCard
                  key={complaint.id}
                  complaint={complaint}
                  onClick={() => navigate(`/complaint/${complaint.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
