"use client";

import { useOrders, useUpdateOrderItemStatus } from "@/hooks/use-orders";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChefHat, Check, Clock, Utensils } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState, useEffect } from "react";

export default function KitchenPage() {
  const { data: orders, isLoading } = useOrders();
  const updateStatusResult = useUpdateOrderItemStatus();

  // Local state for auto-refresh timer display
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleStatusUpdate = (itemId: string, currentStatus: string) => {
    let nextStatus: "PENDING" | "COOKING" | "READY" | "SERVED" = "COOKING";

    if (currentStatus === "PENDING") nextStatus = "COOKING";
    else if (currentStatus === "COOKING") nextStatus = "READY";
    else return; // Don't allow changing from READY back on this view easily

    updateStatusResult.mutate({ itemId, status: nextStatus });
  };

  // Filter orders to only those that have items not yet ready
  const activeOrders = orders?.filter(order =>
    order.orderItems.some(item => item.status === "PENDING" || item.status === "COOKING")
  ) || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING": return <Badge variant="outline" className="bg-zinc-100 text-zinc-600 border-zinc-200">Pending</Badge>;
      case "COOKING": return <Badge variant="outline" className="bg-orange-100 text-orange-600 border-orange-200">Cooking</Badge>;
      case "READY": return <Badge variant="outline" className="bg-green-100 text-green-600 border-green-200">Ready</Badge>;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
            <ChefHat className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Kitchen Display</h1>
            <p className="text-muted-foreground mt-1">Manage incoming order tickets in realtime.</p>
          </div>
        </div>
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          <Clock className="w-4 h-4 animate-pulse text-primary" />
          Live Updates Active
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 h-full">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[400px] rounded-xl" />
          ))}
        </div>
      ) : activeOrders.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-x-auto pb-4 items-start">
          {activeOrders.map((order) => (
            <Card key={order.id} className={`flex flex-col max-h-[80vh] shadow-md border-t-4 ${new Date(now).getTime() - new Date(order.createdAt).getTime() > 15 * 60000
              ? 'border-t-destructive' // Red if waiting > 15m
              : 'border-t-primary'
              }`}>
              <CardHeader className="bg-muted/30 p-4 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">Table {order.table?.tableNumber}</CardTitle>
                    <div className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Order #{order.id.slice(-4).toUpperCase()}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-0">
                <ul className="divide-y">
                  {order.orderItems.map((item) => (
                    <li
                      key={item.id}
                      className={`p-4 flex flex-col gap-2 transition-colors ${item.status === "READY" || item.status === "SERVED"
                        ? "opacity-50 bg-muted/20"
                        : "hover:bg-muted/10 cursor-pointer"
                        }`}
                      onClick={() => handleStatusUpdate(item.id, item.status)}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex gap-3">
                          <div className="font-bold text-lg bg-muted text-foreground w-8 h-8 rounded-md flex items-center justify-center shrink-0">
                            {item.quantity}x
                          </div>
                          <div>
                            <span className={`font-semibold text-base ${item.status === "READY" || item.status === "SERVED" ? "line-through text-muted-foreground" : ""
                              }`}>
                              {item.menuItem.name}
                            </span>
                            {item.notes && (
                              <p className="text-sm text-destructive font-medium mt-1 bg-destructive/10 px-2 py-0.5 rounded w-fit">
                                Note: {item.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        {getStatusBadge(item.status)}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="p-4 bg-muted/30 border-t flex justify-between">
                <div className="text-sm text-muted-foreground">
                  Waiter: {order.waiter?.name.split(" ")[0]}
                </div>
                <Button variant="outline" size="sm" className="w-full max-w-[120px]">
                  <Check className="w-4 h-4 mr-2" /> Mark All
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full min-h-[400px] border rounded-xl border-dashed bg-muted/10">
          <Utensils className="h-16 w-16 text-muted-foreground/30 mb-6" />
          <h3 className="text-2xl font-medium tracking-tight">Kitchen is clear</h3>
          <p className="text-muted-foreground mt-2 text-center max-w-sm">
            There are no pending orders. Take a breather or prepare ingredients!
          </p>
        </div>
      )}
    </div>
  );
}
