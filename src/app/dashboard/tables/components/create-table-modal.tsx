"use client";

import { useState } from "react";
import { useCreateTable } from "@/hooks/use-table";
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

interface CreateTableModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTableModal({ isOpen, onOpenChange }: CreateTableModalProps) {
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("");
  const createTable = useCreateTable();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableNumber.trim() || !capacity) return;

    createTable.mutate(
      {
        tableNumber: tableNumber.trim(),
        capacity: parseInt(capacity, 10),
      },
      {
        onSuccess: () => {
          setTableNumber("");
          setCapacity("");
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Table</DialogTitle>
          <DialogDescription>
            Configure a new table for your restaurant&apos;s floor plan.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="table-number">Table Identifier <span className="text-destructive">*</span></Label>
              <Input
                id="table-number"
                placeholder="e.g. 12 or Patio-1"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                disabled={createTable.isPending}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="table-capacity">Capacity <span className="text-destructive">*</span></Label>
              <Input
                id="table-capacity"
                type="number"
                min="1"
                step="1"
                placeholder="Number of seats (e.g. 4)"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                disabled={createTable.isPending}
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createTable.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createTable.isPending || !tableNumber.trim() || !capacity}
            >
              {createTable.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Table"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
