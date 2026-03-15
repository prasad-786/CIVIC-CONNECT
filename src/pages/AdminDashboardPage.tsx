import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Filter, ChevronDown, Loader2, LogOut,
  Building2, CheckCircle2, Clock, AlertTriangle, Users, Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import AdminComplaintRow from "@/components/AdminComplaintRow";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);

  useEffect(() => {
    fetchComplaints();
    const channel = supabase
      .channel("admin-complaints")
      .on("postgres_changes", { event: "*", schema: "public", table: "complaints" }, () => {
        fetchComplaints();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchComplaints = async () => {
    const { data } = await supabase
      .from("complaints")
      .select("*")
      .order("created_at", { ascending: false });
    setComplaints(data || []);
    setLoading(false);

    // Fetch profiles for user names
    const userIds = [...new Set((data || []).map((c: any) => c.user_id))];
    if (userIds.length > 0) {
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", userIds);
      const profileMap: Record<string, any> = {};
      (profilesData || []).forEach((p: any) => { profileMap[p.id] = p; });
      setProfiles(profileMap);
    }
  };

  const updateComplaint = async (id: string, updates: any) => {
    const { error } = await supabase.from("complaints").update(updates).eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else toast({ title: "Updated", description: "Complaint updated successfully" });
    fetchComplaints();
    setSelectedComplaint(null);
  };

  const filtered = complaints.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      (profiles[c.user_id]?.full_name || "").toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "all" || c.category === categoryFilter;
    const matchStat = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchCat && matchStat;
  });

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === "pending").length,
    inProgress: complaints.filter(c => ["assigned", "in_progress"].includes(c.status)).length,
    resolved: complaints.filter(c => c.status === "resolved").length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar-style header for desktop, top bar for mobile */}
      <div className="page-header px-4 pt-10 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-display text-white">Admin Dashboard</h1>
              <p className="text-xs text-white/70">Municipal Control Panel</p>
            </div>
          </div>
          <button
            onClick={() => { signOut(); navigate("/auth"); }}
            className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center"
          >
            <LogOut className="w-4 h-4 text-white" />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 mt-5">
          {[
            { label: "Total", value: stats.total, color: "bg-white/20 text-white" },
            { label: "Pending", value: stats.pending, color: "bg-amber-400/90 text-amber-900" },
            { label: "Active", value: stats.inProgress, color: "bg-blue-400/90 text-blue-900" },
            { label: "Resolved", value: stats.resolved, color: "bg-green-400/90 text-green-900" },
          ].map(s => (
            <div key={s.label} className={`${s.color} rounded-xl p-2.5 text-center`}>
              <div className="text-lg font-bold font-display">{s.value}</div>
              <div className="text-[9px] font-medium opacity-80">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 -mt-2 pt-4 space-y-3 pb-8">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search complaints or citizens..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 h-11 bg-card"
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="h-10 bg-card text-sm">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="pothole">🕳️ Pothole</SelectItem>
              <SelectItem value="garbage">🗑️ Garbage</SelectItem>
              <SelectItem value="streetlight">💡 Streetlight</SelectItem>
              <SelectItem value="water">💧 Water</SelectItem>
              <SelectItem value="drainage">🌊 Drainage</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-10 bg-card text-sm">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="text-xs text-muted-foreground">{filtered.length} complaint{filtered.length !== 1 ? "s" : ""} found</p>

        {/* Complaints */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(complaint => (
              <AdminComplaintRow
                key={complaint.id}
                complaint={complaint}
                userName={profiles[complaint.user_id]?.full_name || "Unknown"}
                onUpdate={updateComplaint}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
