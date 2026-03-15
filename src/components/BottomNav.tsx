import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Home, Plus, List, Bell, LogOut } from "lucide-react";

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useAuth();

  const items = [
    { icon: Home, label: "Home", path: "/" },
    { icon: List, label: "My Issues", path: "/my-complaints" },
    { icon: Plus, label: "Report", path: "/new-complaint", isPrimary: true },
    { icon: Bell, label: "Alerts", path: "/notifications" },
    { icon: LogOut, label: "Sign Out", action: () => { signOut(); navigate("/auth"); } },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-bottom">
      <div className="max-w-lg mx-auto flex items-center justify-around px-2 py-2">
        {items.map((item) => {
          const isActive = item.path ? location.pathname === item.path : false;

          if (item.isPrimary) {
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path!)}
                className="-mt-6 w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-civic border-4 border-background"
              >
                <item.icon className="w-6 h-6 text-primary-foreground" />
              </button>
            );
          }

          return (
            <button
              key={item.label}
              onClick={() => item.action ? item.action() : navigate(item.path!)}
              className={`mobile-bottom-nav-item flex-1 ${isActive ? "text-primary" : "text-muted-foreground"}`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : ""}`} />
              <span className={`text-[10px] font-medium ${isActive ? "text-primary" : ""}`}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
