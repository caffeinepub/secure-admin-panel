import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertTriangle,
  BarChart2,
  Check,
  Copy,
  Loader2,
  Shield,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useClearAllContent, useStats } from "../../hooks/useQueries";

interface ActionsTabProps {
  principalId: string;
}

export default function ActionsTab({ principalId }: ActionsTabProps) {
  const clearMutation = useClearAllContent();
  const { data: stats } = useStats();
  const [clearOpen, setClearOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleClear = async () => {
    try {
      await clearMutation.mutateAsync();
      toast.success("All content cleared successfully");
      setClearOpen(false);
    } catch {
      toast.error("Failed to clear content");
    }
  };

  const handleCopyPrincipal = async () => {
    await navigator.clipboard.writeText(principalId);
    setCopied(true);
    toast.success("Principal ID copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h2 className="font-display font-bold text-xl text-foreground">
          Admin Actions
        </h2>
        <p className="text-muted-foreground text-sm mt-0.5">
          Perform privileged operations on app data.
        </p>
      </div>

      {/* Stats summary */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-primary" />
              <CardTitle className="font-display font-bold text-base text-foreground">
                Data Summary
              </CardTitle>
            </div>
            <CardDescription className="text-muted-foreground text-sm">
              Current state of app data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-secondary/50 rounded-lg p-3">
                <p className="text-muted-foreground text-xs uppercase tracking-wider font-medium mb-1">
                  Content Items
                </p>
                <p className="font-display font-black text-2xl text-foreground">
                  {stats?.totalContent?.toString() ?? "—"}
                </p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-3">
                <p className="text-muted-foreground text-xs uppercase tracking-wider font-medium mb-1">
                  Total Users
                </p>
                <p className="font-display font-black text-2xl text-foreground">
                  {stats?.totalUsers?.toString() ?? "—"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Admin identity card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.08 }}
      >
        <Card className="bg-card border-primary/20">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <CardTitle className="font-display font-bold text-base text-foreground">
                Your Admin Token
              </CardTitle>
              <Badge
                variant="outline"
                className="ml-auto border-primary/30 text-primary bg-primary/5 text-xs"
              >
                Active
              </Badge>
            </div>
            <CardDescription className="text-muted-foreground text-sm">
              This is your Principal ID — your unique admin credential on the
              ICP network.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="token-box rounded-lg p-4 flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-primary/70 uppercase tracking-widest font-mono mb-1.5">
                  Principal ID / Admin Token
                </p>
                <p className="font-mono text-sm text-primary break-all leading-relaxed">
                  {principalId || "—"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyPrincipal}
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
          </CardContent>
        </Card>
      </motion.div>

      {/* Destructive actions */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.16 }}
      >
        <Card className="bg-card border-destructive/20">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <CardTitle className="font-display font-bold text-base text-foreground">
                Danger Zone
              </CardTitle>
            </div>
            <CardDescription className="text-muted-foreground text-sm">
              These actions are irreversible. Proceed with caution.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4 flex items-start gap-4">
              <div className="flex-1">
                <p className="font-display font-semibold text-sm text-foreground">
                  Clear All Content
                </p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  Permanently removes all{" "}
                  <span className="font-semibold text-foreground">
                    {stats?.totalContent?.toString() ?? "0"} content item
                    {Number(stats?.totalContent ?? 0) !== 1 ? "s" : ""}
                  </span>{" "}
                  from the database. This action cannot be undone.
                </p>
              </div>
              <Button
                data-ocid="actions.clear_button"
                variant="outline"
                size="sm"
                onClick={() => setClearOpen(true)}
                className="flex-shrink-0 border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground gap-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Clear Confirmation Dialog */}
      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent
          data-ocid="actions.clear_dialog"
          className="bg-card border-border text-foreground"
        >
          <AlertDialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-full bg-destructive/10 border border-destructive/25 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <AlertDialogTitle className="font-display font-bold text-foreground text-lg">
                Clear All Content?
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-muted-foreground">
              You are about to delete all{" "}
              <span className="font-semibold text-foreground">
                {stats?.totalContent?.toString() ?? "0"} content item
                {Number(stats?.totalContent ?? 0) !== 1 ? "s" : ""}
              </span>
              . This operation is permanent and cannot be reversed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              data-ocid="actions.cancel_button"
              className="border-border text-foreground hover:bg-secondary bg-transparent"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="actions.confirm_button"
              onClick={handleClear}
              disabled={clearMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {clearMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Clearing...
                </>
              ) : (
                "Yes, Clear Everything"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
