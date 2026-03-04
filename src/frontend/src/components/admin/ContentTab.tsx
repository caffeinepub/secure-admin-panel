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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { ContentItem } from "../../backend.d";
import {
  useAddContent,
  useContent,
  useDeleteContent,
  useUpdateContent,
} from "../../hooks/useQueries";

export default function ContentTab() {
  const { data: items = [], isLoading } = useContent();
  const addMutation = useAddContent();
  const updateMutation = useUpdateContent();
  const deleteMutation = useDeleteContent();

  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<ContentItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<ContentItem | null>(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const resetForm = () => {
    setTitle("");
    setBody("");
  };

  const openAdd = () => {
    resetForm();
    setAddOpen(true);
  };

  const openEdit = (item: ContentItem) => {
    setTitle(item.title);
    setBody(item.body);
    setEditItem(item);
  };

  const handleAdd = async () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    try {
      await addMutation.mutateAsync({ title: title.trim(), body: body.trim() });
      toast.success("Content added successfully");
      setAddOpen(false);
      resetForm();
    } catch {
      toast.error("Failed to add content");
    }
  };

  const handleUpdate = async () => {
    if (!editItem) return;
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    try {
      await updateMutation.mutateAsync({
        id: editItem.id,
        title: title.trim(),
        body: body.trim(),
      });
      toast.success("Content updated");
      setEditItem(null);
      resetForm();
    } catch {
      toast.error("Failed to update content");
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await deleteMutation.mutateAsync(deleteItem.id);
      toast.success("Content deleted");
      setDeleteItem(null);
    } catch {
      toast.error("Failed to delete content");
    }
  };

  const formatDate = (ns: bigint) => {
    const ms = Number(ns) / 1_000_000;
    return new Date(ms).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-xl text-foreground">
            Content Manager
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            {items.length} item{items.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          data-ocid="content.add_button"
          onClick={openAdd}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Content
        </Button>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {isLoading ? (
          <div
            data-ocid="content.loading_state"
            className="flex items-center justify-center gap-2 py-12 text-muted-foreground"
          >
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Loading content...</span>
          </div>
        ) : items.length === 0 ? (
          <div
            data-ocid="content.empty_state"
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <FileText className="w-10 h-10 text-muted-foreground/40 mb-3" />
            <p className="font-display font-semibold text-foreground">
              No content yet
            </p>
            <p className="text-muted-foreground text-sm mt-1 mb-4">
              Create your first content item to get started.
            </p>
            <Button
              onClick={openAdd}
              variant="outline"
              size="sm"
              className="gap-2 border-border"
            >
              <Plus className="w-4 h-4" />
              Add Content
            </Button>
          </div>
        ) : (
          <Table data-ocid="content.table">
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium w-8">
                  #
                </TableHead>
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium">
                  Title
                </TableHead>
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium hidden md:table-cell">
                  Preview
                </TableHead>
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium hidden sm:table-cell">
                  Created
                </TableHead>
                <TableHead className="text-muted-foreground text-xs uppercase tracking-wider font-medium text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <motion.tr
                  key={item.id.toString()}
                  data-ocid={`content.item.${index + 1}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  className="border-border hover:bg-secondary/30 transition-colors"
                >
                  <TableCell className="text-muted-foreground text-sm font-mono">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-foreground text-sm">
                      {item.title}
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="text-muted-foreground text-sm line-clamp-1 max-w-xs">
                      {item.body || (
                        <span className="italic text-muted-foreground/50">
                          No body
                        </span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge
                      variant="outline"
                      className="border-border text-muted-foreground text-xs font-mono"
                    >
                      {formatDate(item.createdAt)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        data-ocid={`content.edit_button.${index + 1}`}
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(item)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-secondary"
                        aria-label="Edit content"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        data-ocid={`content.delete_button.${index + 1}`}
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteItem(item)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        aria-label="Delete content"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          data-ocid="content.add_dialog"
          className="bg-card border-border text-foreground"
        >
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-foreground">
              Add Content
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Create a new content item stored on the ICP blockchain.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-foreground text-sm">Title</Label>
              <Input
                data-ocid="content.title_input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter title..."
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-foreground text-sm">Body</Label>
              <Textarea
                data-ocid="content.body_textarea"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Enter content body..."
                rows={4}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              data-ocid="content.cancel_button"
              variant="outline"
              onClick={() => setAddOpen(false)}
              className="border-border text-foreground hover:bg-secondary"
            >
              Cancel
            </Button>
            <Button
              data-ocid="content.save_button"
              onClick={handleAdd}
              disabled={addMutation.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {addMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Content"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editItem} onOpenChange={(o) => !o && setEditItem(null)}>
        <DialogContent
          data-ocid="content.edit_dialog"
          className="bg-card border-border text-foreground"
        >
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-foreground">
              Edit Content
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Update this content item.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-foreground text-sm">Title</Label>
              <Input
                data-ocid="content.title_input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter title..."
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-foreground text-sm">Body</Label>
              <Textarea
                data-ocid="content.body_textarea"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Enter content body..."
                rows={4}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              data-ocid="content.cancel_button"
              variant="outline"
              onClick={() => setEditItem(null)}
              className="border-border text-foreground hover:bg-secondary"
            >
              Cancel
            </Button>
            <Button
              data-ocid="content.save_button"
              onClick={handleUpdate}
              disabled={updateMutation.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Content"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
      >
        <AlertDialogContent
          data-ocid="content.delete_dialog"
          className="bg-card border-border text-foreground"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display font-bold text-foreground">
              Delete Content
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                &quot;{deleteItem?.title}&quot;
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              data-ocid="content.cancel_button"
              className="border-border text-foreground hover:bg-secondary bg-transparent"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="content.confirm_button"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
