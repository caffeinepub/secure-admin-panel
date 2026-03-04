import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  Check,
  ChevronRight,
  Copy,
  FileText,
  LayoutDashboard,
  Loader2,
  Lock,
  Shield,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useInitializeAdminAccess,
  useIsCallerAdmin,
  useRecordVisit,
} from "../hooks/useQueries";

export default function LandingPage() {
  const navigate = useNavigate();
  const {
    login,
    clear,
    identity,
    isLoggingIn,
    isLoginSuccess,
    isInitializing,
  } = useInternetIdentity();
  const [copied, setCopied] = useState(false);

  const principalId = identity?.getPrincipal().toString();

  const {
    data: isAdmin,
    isLoading: isCheckingAdmin,
    refetch: refetchAdmin,
  } = useIsCallerAdmin();
  const { mutate: recordVisit } = useRecordVisit();
  const { mutate: initializeAdmin, isPending: isInitializingAdmin } =
    useInitializeAdminAccess();

  // Record visit + redirect admin after login
  useEffect(() => {
    if (isLoginSuccess && principalId) {
      recordVisit(principalId);
    }
  }, [isLoginSuccess, principalId, recordVisit]);

  useEffect(() => {
    if (isAdmin === true) {
      void navigate({ to: "/admin" });
    }
  }, [isAdmin, navigate]);

  const handleInitializeAdmin = () => {
    initializeAdmin(undefined, {
      onSuccess: () => {
        void refetchAdmin().then((result) => {
          if (result.data === true) {
            toast.success("Admin access granted! Redirecting…");
            void navigate({ to: "/admin" });
          } else {
            toast.error(
              "Could not grant admin access. The admin role may already be assigned to another principal.",
            );
          }
        });
      },
      onError: () => {
        toast.error(
          "Initialization failed. The secret may be incorrect or admin is already set.",
        );
      },
    });
  };

  const handleCopy = async () => {
    if (!principalId) return;
    await navigator.clipboard.writeText(principalId);
    setCopied(true);
    toast.success("Principal ID copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const features = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      desc: "Real-time stats and overview",
    },
    {
      icon: FileText,
      label: "Content Manager",
      desc: "Create, edit, and delete content",
    },
    { icon: Users, label: "User Insights", desc: "Browse visitor data" },
    {
      icon: Shield,
      label: "Admin Actions",
      desc: "Bulk operations and controls",
    },
  ];

  return (
    <div className="dark relative min-h-screen bg-background overflow-hidden font-body">
      {/* Background */}
      <div
        className="absolute inset-0 grid-texture opacity-60"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "url('/assets/generated/admin-hero-bg.dim_1600x900.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.15,
        }}
        aria-hidden="true"
      />
      {/* Gradient overlays */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 20% 50%, oklch(0.72 0.18 185 / 0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, oklch(0.55 0.22 250 / 0.06) 0%, transparent 50%)",
        }}
        aria-hidden="true"
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-border/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-primary/20 border border-primary/40 flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-foreground">
            AdminVault
          </span>
        </div>
        <Badge
          variant="outline"
          className="border-primary/30 text-primary bg-primary/5 font-mono text-xs"
        >
          ICP Secured
        </Badge>
      </header>

      {/* Main */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-73px)] px-4 py-16">
        <div className="w-full max-w-2xl">
          {/* Hero text */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/25 bg-primary/5 text-primary text-xs font-medium mb-6">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Secured with Internet Computer Protocol
            </div>

            <h1 className="font-display font-black text-5xl sm:text-6xl leading-[1.05] tracking-tight text-foreground mb-4">
              Your Secure{" "}
              <span
                className="text-primary glow-teal-text"
                style={{ fontVariationSettings: '"wght" 900' }}
              >
                Admin Panel
              </span>
            </h1>

            <p className="text-muted-foreground text-lg leading-relaxed max-w-lg mx-auto">
              Connect with Internet Identity to access your admin dashboard.
              Manage content, view users, and perform administrative actions —
              all protected by decentralized auth.
            </p>
          </motion.div>

          {/* Auth card */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="bg-card/80 backdrop-blur-sm border border-border rounded-xl p-6 sm:p-8 shadow-2xl">
              {/* Not logged in */}
              <AnimatePresence mode="wait">
                {!principalId ? (
                  <motion.div
                    key="login"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center"
                  >
                    <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
                      <Lock className="w-7 h-7 text-primary" />
                    </div>
                    <h2 className="font-display font-bold text-xl text-foreground mb-2">
                      Connect to Access
                    </h2>
                    <p className="text-muted-foreground text-sm mb-6">
                      Sign in with your Internet Identity wallet. Your Principal
                      ID serves as your admin credential.
                    </p>
                    <Button
                      data-ocid="login.connect_button"
                      onClick={login}
                      disabled={isLoggingIn || isInitializing}
                      size="lg"
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 h-12 text-base glow-teal transition-all duration-200"
                    >
                      {isLoggingIn || isInitializing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {isInitializing ? "Initializing..." : "Connecting..."}
                        </>
                      ) : (
                        <>
                          <Shield className="w-4 h-4" />
                          Connect & Access Admin Panel
                          <ChevronRight className="w-4 h-4 ml-auto" />
                        </>
                      )}
                    </Button>
                  </motion.div>
                ) : (
                  // Logged in — show principal / token
                  <motion.div
                    key="token"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
                        <Shield className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground uppercase tracking-widest font-medium">
                          Connected
                        </div>
                        <div className="font-display font-bold text-foreground">
                          Admin Credential
                        </div>
                      </div>
                      <div className="ml-auto">
                        <Badge
                          variant="outline"
                          className="border-primary/30 text-primary bg-primary/5 text-xs"
                        >
                          {isCheckingAdmin ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : isAdmin ? (
                            "Admin"
                          ) : (
                            "Non-Admin"
                          )}
                        </Badge>
                      </div>
                    </div>

                    {/* Token display */}
                    <div
                      data-ocid="login.principal_token.panel"
                      className="token-box rounded-lg p-4 mb-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-primary/70 uppercase tracking-widest font-mono mb-1.5">
                            Your Admin Token / Principal ID
                          </p>
                          <p className="font-mono text-sm text-primary break-all leading-relaxed">
                            {principalId}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleCopy}
                          className="flex-shrink-0 h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10"
                          aria-label="Copy Principal ID"
                        >
                          {copied ? (
                            <Check className="w-4 h-4 text-primary" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Action */}
                    {isCheckingAdmin ? (
                      <div
                        data-ocid="login.loading_state"
                        className="flex items-center justify-center gap-2 py-3 text-muted-foreground text-sm"
                      >
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Verifying admin privileges...
                      </div>
                    ) : isAdmin ? (
                      <Button
                        onClick={() => void navigate({ to: "/admin" })}
                        size="lg"
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 h-11 glow-teal"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Enter Admin Panel
                        <ChevronRight className="w-4 h-4 ml-auto" />
                      </Button>
                    ) : (
                      <div
                        data-ocid="access_denied.panel"
                        className="bg-destructive/10 border border-destructive/30 rounded-lg p-4"
                      >
                        <p className="text-destructive text-sm font-medium">
                          This principal does not have admin access.
                        </p>
                        <p className="text-muted-foreground text-xs mt-1">
                          If you are the first user, click below to claim admin
                          access.
                        </p>
                        <div className="flex flex-col gap-2 mt-3">
                          <Button
                            data-ocid="access_denied.primary_button"
                            variant="outline"
                            size="sm"
                            onClick={handleInitializeAdmin}
                            disabled={isInitializingAdmin}
                            className="w-full border-primary/40 text-primary hover:bg-primary/10 hover:text-primary text-xs h-9 font-semibold gap-2"
                          >
                            {isInitializingAdmin ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Claiming Admin Access…
                              </>
                            ) : (
                              <>
                                <Shield className="w-3.5 h-3.5" />
                                Initialize Admin Access
                              </>
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={clear}
                            className="text-muted-foreground hover:text-foreground text-xs h-8"
                          >
                            Disconnect
                          </Button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Features row */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6"
          >
            {features.map((f) => (
              <div
                key={f.label}
                className="bg-card/50 border border-border rounded-lg p-3 flex flex-col gap-1.5 hover:border-primary/25 transition-colors"
              >
                <f.icon className="w-4 h-4 text-primary" />
                <div className="font-display font-semibold text-sm text-foreground">
                  {f.label}
                </div>
                <div className="text-muted-foreground text-xs leading-snug">
                  {f.desc}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center border-t border-border/40">
        <p className="text-muted-foreground text-xs">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Built with ♥ using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
