import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Clock, CheckCircle2, AlertCircle, Loader2, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import ComplaintCard from "@/components/ComplaintCard";

const STATUS_FILTERS = ["all", "pending", "assigned", "in_progress", "resolved", "closed"];

export default function MyComplaintsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchComplaints();
    // Realtime subscription
    const channel = supabase
      .channel("my-complaints")
      .on("postgres_changes", { event: "*", schema: "public", table: "complaints", filter: `user_id=eq.${user?.id}` }, () => {
        fetchComplaints();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchComplaints = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("complaints")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setComplaints(data || []);
    setLoading(false);
  };

  const filtered = complaints.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === "pending").length,
    inProgress: complaints.filter(c => ["assigned", "in_progress"].includes(c.status)).length,
    resolved: complaints.filter(c => c.status === "resolved").length,
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="page-header px-4 pt-12 pb-8 flex items-start gap-3">
        <button onClick={() => navigate("/")} className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center mt-0.5">
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold font-display text-white">My Complaints</h1>
          <p className="text-sm text-white/70 mt-0.5">Track all your reported issues</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-4 -mt-4 grid grid-cols-4 gap-2 mb-4">
        {[
          { label: "Total", value: stats.total, color: "bg-primary text-primary-foreground" },
          { label: "Pending", value: stats.pending, color: "bg-amber-500 text-white" },
          { label: "Active", value: stats.inProgress, color: "bg-blue-600 text-white" },
          { label: "Resolved", value: stats.resolved, color: "bg-green-600 text-white" },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-xl p-3 text-center`}>
            <div className="text-xl font-bold font-display">{s.value}</div>
            <div className="text-[10px] opacity-80 font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="px-4 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search complaints..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 h-11 bg-card"
          />
        </div>

        {/* Status filter */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {STATUS_FILTERS.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {s === "all" ? "All" : s.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
            </button>
          ))}
        </div>

        {/* Complaints list */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-foreground font-medium">No complaints found</p>
            <p className="text-sm text-muted-foreground mt-1">
              {complaints.length === 0 ? "You haven't reported any issues yet" : "No matches for your search"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(complaint => (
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
  );
}
