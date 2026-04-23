"use client";

import { useState } from "react";
import { useCategories, useCreateMenuItem } from "@/hooks/use-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CreateMenuItemModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateMenuItemModal({ isOpen, onOpenChange }: CreateMenuItemModalProps) {
  const { data: categories, isLoading: isCategoriesLoading } = useCategories();
  const createMenuItem = useCreateMenuItem();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || !categoryId) return;

    createMenuItem.mutate(
      {
        name: name.trim(),
        price: parseFloat(price),
        categoryId,
        description: description.trim() || null,
        isAvailable,
      },
      {
        onSuccess: () => {
          // Reset form
          setName("");
          setPrice("");
          setCategoryId("");
          setDescription("");
          setIsAvailable(true);
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Menu Item</DialogTitle>
          <DialogDescription>
            Create a new dish or drink for your restaurant&apos;s menu.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="item-name">Name <span className="text-destructive">*</span></Label>
              <Input
                id="item-name"
                placeholder="e.g. Margherita Pizza"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={createMenuItem.isPending}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="item-price">Price (₹) <span className="text-destructive">*</span></Label>
                <Input
                  id="item-price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  disabled={createMenuItem.isPending}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-category">Category <span className="text-destructive">*</span></Label>
                <Select
                  value={categoryId}
                  onValueChange={setCategoryId}
                  disabled={createMenuItem.isPending || isCategoriesLoading}
                  required
                >
                  <SelectTrigger id="item-category">
                    <SelectValue placeholder="Select one" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                    {!categories?.length && (
                      <SelectItem value="none" disabled>
                        No categories found
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="item-description">Description</Label>
              <Textarea
                id="item-description"
                placeholder="Brief description of the dish..."
                className="resize-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={createMenuItem.isPending}
                rows={3}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
              <div className="space-y-0.5">
                <Label htmlFor="item-availability" className="text-base">
                  Available
                </Label>
                <p className="text-sm text-muted-foreground">
                  Is this item currently in stock?
                </p>
              </div>
              <Switch
                id="item-availability"
                checked={isAvailable}
                onCheckedChange={setIsAvailable}
                disabled={createMenuItem.isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMenuItem.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMenuItem.isPending || !name.trim() || !price || !categoryId}
            >
              {createMenuItem.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Item"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
