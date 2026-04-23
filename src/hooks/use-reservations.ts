"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface Reservation {
  id: string;
  customerName: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  tableId: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  restaurantId: string;
  createdAt: string;
}

export function useReservations() {
  return useQuery<Reservation[]>({
    queryKey: ["reservations"],
    queryFn: async () => {
      const res = await fetch("/api/reservations");
      if (!res.ok) throw new Error("Failed to fetch reservations");
      return res.json();
    },
  });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { customerName: string; phone: string; guests: number; date: string; time: string; tableId: string }) => {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create reservation");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      toast.success("Reservation created");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to add reservation");
    }
  });
}

export function useUpdateReservationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: string; status: "PENDING" | "CONFIRMED" | "CANCELLED" }) => {
      const res = await fetch(`/api/reservations/${data.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: data.status }),
      });
      if (!res.ok) throw new Error("Failed to update reservation");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      toast.success("Reservation status updated");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    }
  });
}
