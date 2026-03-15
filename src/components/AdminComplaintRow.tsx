import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Clock, Building2, ChevronDown, ChevronUp, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const CATEGORY_CONFIG: Record<string, { icon: string; label: string }> = {
  pothole: { icon: "🕳️", label: "Pothole" },
  garbage: { icon: "🗑️", label: "Garbage" },
  streetlight: { icon: "💡", label: "Streetlight" },
  water: { icon: "💧", label: "Water" },
  drainage: { icon: "🌊", label: "Drainage" },
};

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "status-badge-pending" },
  assigned: { label: "Assigned", className: "status-badge-assigned" },
  in_progress: { label: "In Progress", className: "status-badge-in_progress" },
  resolved: { label: "Resolved", className: "status-badge-resolved" },
  closed: { label: "Closed", className: "status-badge-closed" },
};

const DEPT_OPTIONS = [
  { value: "road", label: "Road Department" },
  { value: "sanitation", label: "Sanitation Department" },
  { value: "electrical", label: "Electrical Department" },
  { value: "water", label: "Water Department" },
];

interface AdminComplaintRowProps {
  complaint: any;
  userName: string;
  onUpdate: (id: string, updates: any) => void;
}

export default function AdminComplaintRow({ complaint, userName, onUpdate }: AdminComplaintRowProps) {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState(complaint.status);
  const [department, setDepartment] = useState(complaint.department || "");
  const [adminNotes, setAdminNotes] = useState(complaint.admin_notes || "");
  const [saving, setSaving] = useState(false);

  const cat = CATEGORY_CONFIG[complaint.category] || { icon: "📋", label: complaint.category };
  const statusCfg = STATUS_CONFIG[complaint.status] || STATUS_CONFIG.pending;

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(complaint.id, {
      status,
      department: department || null,
      admin_notes: adminNotes || null,
    });
    setSaving(false);
  };

  return (
    <div className={`civic-card overflow-hidden transition-all ${expanded ? "shadow-civic" : ""}`}>
      {/* Main row */}
      <div
        className="p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-lg shrink-0">
            {cat.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-foreground text-sm truncate">{complaint.title}</h3>
              {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge className={`text-[10px] px-2 py-0.5 border ${statusCfg.className}`}>
                {statusCfg.label}
              </Badge>
              <span className="text-[11px] text-muted-foreground">{cat.label}</span>
            </div>
            <div className="flex items-center gap-3 mt-1.5">
              <div className="flex items-center gap-1">
                <User className="w-3 h-3 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">{userName}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">
                  {formatDistanceToNow(new Date(complaint.created_at), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded admin panel */}
      {expanded && (
        <div className="border-t border-border p-4 bg-muted/30 space-y-4 animate-slide-up">
          {complaint.description && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-1">DESCRIPTION</p>
              <p className="text-sm text-foreground">{complaint.description}</p>
            </div>
          )}

          {complaint.address && (
            <div className="flex items-start gap-1.5">
              <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">{complaint.address}</p>
            </div>
          )}

          {complaint.image_url && (
            <img src={complaint.image_url} alt="" className="w-full h-40 object-cover rounded-lg" />
          )}

          {/* Status update */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5">UPDATE STATUS</p>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-10 bg-card text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Department */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5">ASSIGN DEPARTMENT</p>
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger className="h-10 bg-card text-sm">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {DEPT_OPTIONS.map(d => (
                  <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Admin notes */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-1.5">ADMIN NOTES</p>
            <Textarea
              placeholder="Add notes for the citizen..."
              value={adminNotes}
              onChange={e => setAdminNotes(e.target.value)}
              className="bg-card text-sm min-h-[80px] resize-none"
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 h-10 text-sm font-semibold bg-primary"
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setExpanded(false)}
              className="h-10 text-sm"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
