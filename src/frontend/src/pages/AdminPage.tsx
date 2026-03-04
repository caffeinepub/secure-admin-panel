import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "@tanstack/react-router";
import {
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Shield,
  Users,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import ActionsTab from "../components/admin/ActionsTab";
import ContentTab from "../components/admin/ContentTab";
import DashboardTab from "../components/admin/DashboardTab";
import UsersTab from "../components/admin/UsersTab";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsCallerAdmin } from "../hooks/useQueries";

type Tab = "dashboard" | "content" | "users" | "actions";

export default function AdminPage() {
  const navigate = useNavigate();
  const { identity, clear, isInitializing } = useInternetIdentity();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const principalId = identity?.getPrincipal().toString();
  const { data: isAdmin, isLoading: isCheckingAdmin } = useIsCallerAdmin();

  const handleLogout = () => {
    clear();
    toast.success("Logged out successfully");
    void navigate({ to: "/" });
  };

  const navItems = [
    {
      id: "dashboard" as Tab,
      label: "Dashboard",
      icon: LayoutDashboard,
      ocid: "admin.sidebar.dashboard_link",
    },
    {
      id: "content" as Tab,
      label: "Content",
      icon: FileText,
      ocid: "admin.sidebar.content_link",
    },
    {
      id: "users" as Tab,
      label: "Users",
      icon: Users,
      ocid: "admin.sidebar.users_link",
    },
    {
      id: "actions" as Tab,
      label: "Admin Actions",
      icon: Zap,
      ocid: "admin.sidebar.actions_link",
    },
  ];

  // Loading
  if (isInitializing || isCheckingAdmin) {
    return (
      <div className="dark min-h-screen bg-background flex items-center justify-center">
        <div
          data-ocid="dashboard.loading_state"
          className="flex flex-col items-center gap-3"
        >
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-muted-foreground text-sm">Verifying access...</p>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!identity) {
    return (
      <div className="dark min-h-screen bg-background flex items-center justify-center px-4">
        <div
          data-ocid="access_denied.panel"
          className="bg-card border border-border rounded-xl p-8 max-w-md w-full text-center"
        >
          <Shield className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display font-bold text-xl text-foreground mb-2">
            Not Connected
          </h2>
          <p className="text-muted-foreground text-sm mb-5">
            You must connect your Internet Identity to access this panel.
          </p>
          <Button
            onClick={() => void navigate({ to: "/" })}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  // Access denied
  if (isAdmin === false) {
    return (
      <div className="dark min-h-screen bg-background grid-texture flex items-center justify-center px-4">
        <div
          data-ocid="access_denied.panel"
          className="bg-card border border-destructive/30 rounded-xl p-8 max-w-md w-full text-center"
        >
          <div className="w-14 h-14 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-7 h-7 text-destructive" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-2">
            Access Denied
          </h2>
          <p className="text-muted-foreground text-sm mb-4">
            Your principal does not have admin privileges.
          </p>
          <div className="token-box rounded-lg p-3 mb-5 text-left">
            <p className="text-[10px] text-primary/70 uppercase tracking-widest font-mono mb-1">
              Your Principal
            </p>
            <p className="font-mono text-xs text-primary break-all">
              {principalId}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="border-border text-foreground hover:bg-secondary"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Disconnect
          </Button>
        </div>
      </div>
    );
  }

  const tabContent: Record<Tab, React.ReactNode> = {
    dashboard: <DashboardTab principalId={principalId ?? ""} />,
    content: <ContentTab />,
    users: <UsersTab />,
    actions: <ActionsTab principalId={principalId ?? ""} />,
  };

  return (
    <div className="dark min-h-screen bg-background flex font-body">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 h-screen w-60 flex-shrink-0 z-40 flex flex-col border-r border-border bg-sidebar transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ maxHeight: "100vh" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-sidebar-border">
          <div className="w-7 h-7 rounded bg-primary/20 border border-primary/40 flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-sidebar-foreground">
            AdminVault
          </span>
          <button
            type="button"
            className="ml-auto lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium px-3 py-2">
            Navigation
          </p>
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={item.ocid}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                activeTab === item.id
                  ? "bg-sidebar-accent text-primary border border-primary/20"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-foreground border border-transparent"
              }`}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
              {activeTab === item.id && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </nav>

        <Separator className="bg-sidebar-border" />

        {/* User section */}
        <div className="p-3">
          <div className="px-3 py-2 rounded-lg bg-sidebar-accent/40 border border-sidebar-border mb-2">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1 font-mono">
              Principal
            </p>
            <p className="font-mono text-[11px] text-primary truncate">
              {principalId?.slice(0, 28)}…
            </p>
            <Badge
              variant="outline"
              className="mt-1.5 border-primary/30 text-primary bg-primary/5 text-[10px] h-4 px-1.5"
            >
              Admin
            </Badge>
          </div>
          <Button
            data-ocid="admin.logout_button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-2 text-sm h-9"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 px-5 py-3.5 border-b border-border bg-background/90 backdrop-blur-sm">
          <button
            type="button"
            className="lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="font-display font-bold text-lg text-foreground leading-none">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-muted-foreground text-xs mt-0.5">Admin Panel</p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Badge
              variant="outline"
              className="hidden sm:flex border-primary/30 text-primary bg-primary/5 text-xs"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5" />
              Admin Session
            </Badge>
            <Button
              data-ocid="admin.logout_button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-1.5 h-8 text-sm hidden sm:flex"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </Button>
          </div>
        </header>

        {/* Tab content */}
        <main className="flex-1 overflow-auto p-5 sm:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="h-full"
            >
              {tabContent[activeTab]}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="py-3 px-5 border-t border-border/40 text-center">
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
    </div>
  );
}
