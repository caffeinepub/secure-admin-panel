import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Users } from "lucide-react";
import { motion } from "motion/react";
import { useUsers } from "../../hooks/useQueries";

export default function UsersTab() {
  const { data: users = [], isLoading } = useUsers();

  const formatDate = (ns: bigint) => {
    const ms = Number(ns) / 1_000_000;
    return new Date(ms).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const truncatePrincipal = (p: string) => {
    if (p.length <= 20) return p;
    return `${p.slice(0, 12)}...${p.slice(-8)}`;
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-xl text-foreground">
            User Insights
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            All registered visitors
          </p>
        </div>
        <Card className="bg-card border-border">
          <CardHeader className="py-2 px-4">
            <CardTitle className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              Total Users
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2 px-4 pt-0">
            <p className="font-display font-black text-2xl text-primary">
              {isLoading ? "—" : users.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {isLoading ? (
          <div
            data-ocid="users.loading_state"
            className="flex items-center justify-center gap-2 py-12 text-muted-foreground"
          >
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Loading users...</span>
          </div>
        ) : users.length === 0 ? (
          <div
            data-ocid="users.empty_state"
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <Users className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <p className="font-display font-semibold text-foreground">
              No users yet
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Users will appear here after they visit the app.
            </p>
          </div>
        ) : (
          <Table data-ocid="users.table">
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium w-12">
                  #
                </TableHead>
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium">
                  Principal ID
                </TableHead>
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium hidden sm:table-cell">
                  Last Visit
                </TableHead>
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium hidden md:table-cell">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user, index) => (
                <motion.tr
                  key={user.id.toString()}
                  data-ocid={`users.item.${index + 1}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  className="border-border hover:bg-secondary/30 transition-colors"
                >
                  <TableCell className="text-muted-foreground text-sm font-mono">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary text-[10px] font-mono font-bold">
                          {user.principal.slice(0, 1).toUpperCase()}
                        </span>
                      </div>
                      <span
                        className="font-mono text-xs text-foreground"
                        title={user.principal}
                      >
                        {truncatePrincipal(user.principal)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <span className="text-muted-foreground text-xs">
                      {formatDate(user.visitedAt)}
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <Badge
                      variant="outline"
                      className="border-primary/25 text-primary bg-primary/5 text-xs"
                    >
                      Visitor
                    </Badge>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Info note */}
      <p className="text-muted-foreground/60 text-xs">
        Showing all {users.length} registered visitor
        {users.length !== 1 ? "s" : ""} • Read-only view
      </p>
    </div>
  );
}
