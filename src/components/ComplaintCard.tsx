import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, ChevronRight, Building2 } from "lucide-react";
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

const DEPT_CONFIG: Record<string, string> = {
  road: "Road Department",
  sanitation: "Sanitation Dept",
  electrical: "Electrical Dept",
  water: "Water Department",
};

interface ComplaintCardProps {
  complaint: any;
  onClick?: () => void;
  showUser?: boolean;
  userName?: string;
}

export default function ComplaintCard({ complaint, onClick, showUser, userName }: ComplaintCardProps) {
  const cat = CATEGORY_CONFIG[complaint.category] || { icon: "📋", label: complaint.category };
  const status = STATUS_CONFIG[complaint.status] || { label: complaint.status, className: "" };

  return (
    <div
      className="civic-card p-4 cursor-pointer hover:shadow-civic transition-all duration-200 active:scale-[0.99]"
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-muted flex items-center justify-center text-xl shrink-0">
          {cat.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground text-sm leading-tight truncate">{complaint.title}</h3>
            <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
          </div>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <Badge className={`text-[10px] px-2 py-0.5 border ${status.className}`}>
              {status.label}
            </Badge>
            <span className="text-[11px] text-muted-foreground">{cat.label}</span>
          </div>
          {complaint.address && (
            <div className="flex items-center gap-1 mt-1.5">
              <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
              <span className="text-[11px] text-muted-foreground truncate">{complaint.address}</span>
            </div>
          )}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-muted-foreground" />
              <span className="text-[11px] text-muted-foreground">
                {formatDistanceToNow(new Date(complaint.created_at), { addSuffix: true })}
              </span>
            </div>
            {complaint.department && (
              <div className="flex items-center gap-1">
                <Building2 className="w-3 h-3 text-primary" />
                <span className="text-[11px] text-primary font-medium">{DEPT_CONFIG[complaint.department] || complaint.department}</span>
              </div>
            )}
          </div>
          {showUser && userName && (
            <p className="text-[11px] text-muted-foreground mt-1">👤 {userName}</p>
          )}
        </div>
      </div>
      {complaint.image_url && (
        <img src={complaint.image_url} alt="Complaint" className="mt-3 w-full h-28 object-cover rounded-lg" />
      )}
    </div>
  );
}
