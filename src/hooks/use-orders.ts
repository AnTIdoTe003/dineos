"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Table } from "./use-table";
import { MenuItem } from "./use-menu";

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: number;
  status: "PENDING" | "COOKING" | "READY" | "SERVED";
  notes: string | null;
  menuItem: MenuItem;
}

export interface Order {
  id: string;
  restaurantId: string;
  tableId: string;
  waiterId: string;
  status: "CREATED" | "CONFIRMED" | "COOKING" | "READY" | "SERVED" | "PAID";
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  createdAt: string;
  table?: Table;
  waiter?: { id: string; name: string };
  orderItems: OrderItem[];
}

export function useOrders() {
  return useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await fetch("/api/orders");
      if (!res.ok) throw new Error("Failed to fetch orders");
      return res.json();
    },
    refetchInterval: 3000, // Poll every 3 seconds for KDS / Waiter POS realtime updates
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { tableId: string, items: Array<{ menuItemId: string, quantity: number, price: number, notes?: string }> }) => {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create order");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["tables"] }); // Refresh tables since status changes to OCCUPIED
      toast.success("Order dispatched to kitchen");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create order");
    }
  });
}

// Update specific order item status (KDS functionality)
export function useUpdateOrderItemStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { itemId: string, status: "PENDING" | "COOKING" | "READY" | "SERVED" }) => {
      const res = await fetch(`/api/orders/items/${data.itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: data.status }),
      });
      if (!res.ok) throw new Error("Failed to update item status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update item");
    }
  });
}

// Fetch a single order by ID
export function useOrder(orderId: string) {
  return useQuery<Order & { restaurant?: { name: string; address?: string; phone?: string } }>({
    queryKey: ["order", orderId],
    queryFn: async () => {
      const res = await fetch(`/api/orders/${orderId}`);
      if (!res.ok) throw new Error("Failed to fetch order");
      return res.json();
    },
    enabled: !!orderId,
  });
}
