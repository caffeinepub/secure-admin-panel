import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Loader2, Shield, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";
import { useStats } from "../../hooks/useQueries";

interface DashboardTabProps {
  principalId: string;
}

export default function DashboardTab({ principalId }: DashboardTabProps) {
  const { data: stats, isLoading } = useStats();

  const statCards = [
    {
      label: "Total Content Items",
      value: stats?.totalContent?.toString() ?? "0",
      icon: FileText,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      label: "Total Users",
      value: stats?.totalUsers?.toString() ?? "0",
      icon: Users,
      color: "text-chart-2",
      bg: "bg-chart-2/10",
      border: "border-chart-2/20",
    },
    {
      label: "Admin Session",
      value: "Active",
      icon: Shield,
      color: "text-chart-4",
      bg: "bg-chart-4/10",
      border: "border-chart-4/20",
    },
    {
      label: "System Status",
      value: "Online",
      icon: TrendingUp,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-card border border-border rounded-xl p-6 relative overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-30 grid-texture"
          aria-hidden="true"
        />
        <div
          className="absolute right-0 top-0 w-64 h-full opacity-5"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at right center, oklch(0.72 0.18 185) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs text-primary font-medium uppercase tracking-widest">
              Admin Session Active
            </span>
          </div>
          <h2 className="font-display font-black text-2xl sm:text-3xl text-foreground mb-1">
            Welcome back, Admin
          </h2>
          <p className="text-muted-foreground text-sm">
            You are authenticated as:
          </p>
          <div className="token-box rounded-lg px-3 py-2 mt-2 inline-block">
            <span className="font-mono text-xs text-primary break-all">
              {principalId || "—"}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div>
        <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-widest mb-3">
          Overview
        </h3>
        {isLoading ? (
          <div
            data-ocid="dashboard.loading_state"
            className="flex items-center gap-2 py-8 justify-center text-muted-foreground"
          >
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Loading stats...</span>
          </div>
        ) : (
          <div
            data-ocid="dashboard.stats.card"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {statCards.map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
              >
                <Card
                  className={`bg-card border ${card.border} hover:border-primary/30 transition-colors`}
                >
                  <CardHeader className="pb-2 pt-4 px-4">
                    <div
                      className={`w-8 h-8 rounded-lg ${card.bg} border ${card.border} flex items-center justify-center mb-2`}
                    >
                      <card.icon className={`w-4 h-4 ${card.color}`} />
                    </div>
                    <CardTitle className="text-muted-foreground text-xs font-medium">
                      {card.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pb-4 px-4">
                    <p
                      className={`font-display font-black text-3xl ${card.color}`}
                    >
                      {card.value}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Quick tips */}
      <div>
        <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-widest mb-3">
          Quick Guide
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            {
              title: "Content Manager",
              desc: "Add, edit, or delete content items. Changes are stored on the ICP blockchain.",
              icon: FileText,
            },
            {
              title: "User Insights",
              desc: "View all users who have visited the app, including their Principal IDs and timestamps.",
              icon: Users,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-card border border-border rounded-lg p-4 flex gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                <item.icon className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <p className="font-display font-semibold text-sm text-foreground">
                  {item.title}
                </p>
                <p className="text-muted-foreground text-xs mt-0.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
