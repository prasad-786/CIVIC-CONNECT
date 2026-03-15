import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Building2, Mail, Lock, User, Phone, ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, phone },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        toast({
          title: "Account created!",
          description: "Please check your email to verify your account.",
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate("/");
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="page-header flex flex-col items-center text-center px-6 py-12">
        <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center mb-4">
          <Building2 className="w-9 h-9 text-accent" />
        </div>
        <h1 className="text-2xl font-bold font-display text-primary-foreground">CivicAlert</h1>
        <p className="text-sm text-primary-foreground/70 mt-1">Municipal Issue Reporting System</p>
      </div>

      {/* Form card */}
      <div className="flex-1 -mt-4 bg-background rounded-t-3xl px-5 pt-8 pb-10">
        {/* Tab switcher */}
        <div className="flex bg-muted rounded-xl p-1 mb-8">
          <button
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === "login" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
            onClick={() => setMode("login")}
          >
            Sign In
          </button>
          <button
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${mode === "register" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <Label className="text-sm font-medium text-foreground mb-1.5 block">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="John Doe"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="pl-10 h-12 bg-card border-border"
                    required
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-foreground mb-1.5 block">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="+1 234 567 890"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="pl-10 h-12 bg-card border-border"
                    type="tel"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <Label className="text-sm font-medium text-foreground mb-1.5 block">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="pl-10 h-12 bg-card border-border"
                type="email"
                required
              />
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground mb-1.5 block">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="pl-10 pr-10 h-12 bg-card border-border"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-13 text-base font-semibold rounded-xl bg-primary hover:bg-primary-light gap-2 mt-6"
            disabled={loading}
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            {mode === "login" ? "New to CivicAlert? " : "Already have an account? "}
            <button
              className="text-primary font-semibold"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
        </div>

        {/* Admin hint */}
        <div className="mt-8 p-4 bg-muted/60 rounded-xl border border-border">
          <p className="text-xs text-muted-foreground text-center">
            🔐 <strong>Admin access?</strong> Use your admin credentials to access the dashboard
          </p>
        </div>
      </div>
    </div>
  );
}
