"use client";

import { useQuery } from "@tanstack/react-query";
import { Order } from "./use-orders";

export interface DashboardMetrics {
  totalRevenueToday: number;
  ordersCountToday: number;
  activeTablesCount: number;
  totalTablesCount: number;
  staffCount: number;
  recentOrders: Order[];
}

export function useDashboardMetrics() {
  return useQuery<DashboardMetrics>({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await fetch("/api/analytics");
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
  });
}
