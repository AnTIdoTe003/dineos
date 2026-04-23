"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Receipt, UtensilsCrossed, TrendingUp, Clock } from "lucide-react";
import { useDashboardMetrics } from "@/hooks/use-analytics";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { data: metrics, isLoading } = useDashboardMetrics();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-20 w-1/3" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Skeleton className="col-span-4 h-96" />
          <Skeleton className="col-span-3 h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1">Welcome back. Here&apos;s what&apos;s happening at your restaurant today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Stats Cards */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Today</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${metrics?.totalRevenueToday.toFixed(2) || "0.00"}</div>
            <p className="text-xs text-muted-foreground">From paid orders</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Orders Today</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.ordersCountToday || 0}</div>
            <p className="text-xs text-muted-foreground">Total tickets generated</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tables</CardTitle>
            <UtensilsCrossed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.activeTablesCount || 0} / {metrics?.totalTablesCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              {metrics && metrics.totalTablesCount > 0
                ? `${Math.round((metrics.activeTablesCount / metrics.totalTablesCount) * 100)}% capacity utilized`
                : "No tables set up"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.staffCount || 0}</div>
            <p className="text-xs text-muted-foreground">Registered employees</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Welcome to DineOS</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col justify-center items-center min-h-[300px] bg-muted/10 rounded-md border border-dashed text-center p-8">
            <UtensilsCrossed className="h-16 w-16 text-muted-foreground/30 mb-4" />
            <h3 className="text-xl font-medium mb-2">Phase 3 Features Completed!</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Your comprehensive multi-tenant POS and restaurant management suite is live.
              Navigate through the sidebar to explore Menu customization, Table Management, Orders parsing, the Kitchen Display, and Billing dashboards.
            </p>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {metrics?.recentOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No recent orders found.</p>
              ) : (
                metrics?.recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none flex items-center gap-2">
                        Order #{order.id.slice(-4).toUpperCase()}
                        <Badge variant="outline" className="text-[10px]">{order.status}</Badge>
                      </p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                        <span className="mx-1">•</span>
                        Table {order.table?.tableNumber || "N/A"}
                      </p>
                    </div>
                    <div className="ml-auto font-bold">${order.total.toFixed(2)}</div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
