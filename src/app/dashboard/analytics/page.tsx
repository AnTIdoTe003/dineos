"use client";

import { useDashboardMetrics } from "@/hooks/use-analytics";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Users, Utensils, IndianRupee } from "lucide-react";
import { format } from "date-fns";

export default function AnalyticsPage() {
  const { data: metrics, isLoading, error } = useDashboardMetrics();

  if (error) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center rounded-xl border border-dashed text-center mt-6">
        <h3 className="text-xl font-medium text-destructive">Failed to load analytics</h3>
        <p className="text-sm text-muted-foreground mt-2">Please try refreshing the page.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1">Real-time metrics and performance across your restaurant today.</p>
      </div>

      {/* Top Metrics Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-[120px]" />
            ) : (
              <>
                <div className="text-2xl font-bold">₹{metrics?.totalRevenueToday?.toFixed(2) || "0.00"}</div>
                <p className="text-xs text-muted-foreground mt-1">+20.1% from yesterday</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Orders Today</CardTitle>
            <ShoppingBag className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-[80px]" />
            ) : (
              <>
                <div className="text-2xl font-bold">+{metrics?.ordersCountToday || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">+15 from yesterday</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tables</CardTitle>
            <Utensils className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-[60px]" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {metrics?.activeTablesCount || 0} <span className="text-sm font-normal text-muted-foreground">/ {metrics?.totalTablesCount || 0}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Currently occupied</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Staff Members</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-[60px]" />
            ) : (
              <>
                <div className="text-2xl font-bold">{metrics?.staffCount || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Active accounts</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 lg:col-span-5 hover:border-primary/50 transition-colors">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>
              You had {metrics?.ordersCountToday || 0} total orders today.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : metrics?.recentOrders && metrics.recentOrders.length > 0 ? (
              <div className="space-y-4">
                {metrics.recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg bg-card/50 hover:bg-accent/10 transition-colors">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">Order #{order.id.slice(-6).toUpperCase()}</span>
                        {order.table && (
                          <Badge variant="outline" className="text-[10px] h-5">Table {order.table.tableNumber}</Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(order.createdAt), "MMM d, h:mm a")}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <Badge variant={order.status === "PAID" ? "default" : "secondary"}>
                        {order.status}
                      </Badge>
                      <span className="font-semibold text-primary">₹{order.total.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center bg-muted/20 border-dashed border rounded-lg">
                <p className="text-sm font-medium">No recent orders found</p>
                <p className="text-xs text-muted-foreground mt-1">New orders will appear here automatically.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Placeholder for future features or charts */}
        <Card className="col-span-3 lg:col-span-2 flex flex-col items-center justify-center text-center p-6 bg-muted/10 border-dashed hover:border-primary/50 transition-colors">
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <span className="text-xl">📈</span>
          </div>
          <h3 className="font-medium">More Charts Coming Soon</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Detailed revenue breakdowns and menu item popularity analytics will be added in a future update.
          </p>
        </Card>
      </div>
    </div>
  );
}
