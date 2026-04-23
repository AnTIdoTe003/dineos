"use client";

import { useState } from "react";
import { useUpdateCategory, Category } from "@/hooks/use-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface EditCategoryModalProps {
  category: Category | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditCategoryModal({ category, isOpen, onOpenChange }: EditCategoryModalProps) {
  const [name, setName] = useState("");
  const updateCategory = useUpdateCategory();

  // Synced derived state pattern for tracking the active category
  const [prevCategory, setPrevCategory] = useState<Category | null>(null);
  if (category !== prevCategory) {
    setPrevCategory(category);
    setName(category ? category.name : "");
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category) return;

    updateCategory.mutate(
      { id: category.id, name: name.trim() },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
          <DialogDescription>
            Change the name of this category.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-category-name">Category Name</Label>
              <Input
                id="edit-category-name"
                placeholder="e.g. Desserts"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={updateCategory.isPending}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateCategory.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateCategory.isPending || !name.trim() || name === category?.name}>
              {updateCategory.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
