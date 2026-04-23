"use client";

import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useState, useMemo } from "react";
import Image from "next/image";
import { ShoppingBag, Minus, Plus, Utensils, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string | null;
  imageUrl: string | null;
}

interface Category {
  id: string;
  name: string;
  menuItems: MenuItem[];
}

export default function PublicMenuPage() {
  const params = useParams() as { restaurantId: string };
  const restaurantId = params.restaurantId;

  const { data: menuData, isLoading: menuLoading, error: menuError } = useQuery({
    queryKey: ["publicMenu", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/public/menu/${restaurantId}`);
      if (!res.ok) throw new Error("Could not load menu");
      return res.json() as Promise<{ restaurantName: string, categories: Category[] }>;
    }
  });

  const { data: tablesData, isLoading: tablesLoading } = useQuery({
    queryKey: ["publicTables", restaurantId],
    queryFn: async () => {
      const res = await fetch(`/api/public/tables/${restaurantId}`);
      if (!res.ok) throw new Error("Failed to load tables");
      return res.json() as Promise<{ id: string, tableNumber: string }[]>;
    }
  });

  const orderMutation = useMutation({
    mutationFn: async (payload: { restaurantId: string, tableId: string, items: { menuItemId: string, quantity: number, notes?: string }[] }) => {
      const res = await fetch("/api/public/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to place order");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("Order placed successfully! The kitchen is preparing your food.");
      setCart({});
      setSelectedTable("");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to place order";
      toast.error(msg);
    }
  });

  const [cart, setCart] = useState<Record<string, { item: MenuItem, quantity: number, notes: string }>>({});
  const [selectedTable, setSelectedTable] = useState("");

  const addToCart = (item: MenuItem) => {
    setCart(prev => ({
      ...prev,
      [item.id]: {
        item,
        quantity: (prev[item.id]?.quantity || 0) + 1,
        notes: prev[item.id]?.notes || ""
      }
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => {
      const next = { ...prev };
      if (next[itemId]) {
        if (next[itemId].quantity > 1) {
          next[itemId].quantity -= 1;
        } else {
          delete next[itemId];
        }
      }
      return next;
    });
  };

  const updateNotes = (itemId: string, notes: string) => {
    if (!cart[itemId]) return;
    setCart(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], notes }
    }));
  };

  const cartItems = Object.values(cart);
  const cartTotal = useMemo(() => cartItems.reduce((acc, curr) => acc + (curr.item.price * curr.quantity), 0), [cartItems]);
  const tax = cartTotal * 0.05;
  const grandTotal = cartTotal + tax;

  const handlePlaceOrder = () => {
    if (!selectedTable) {
      toast.error("Please select a table to place your order.");
      return;
    }
    if (cartItems.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    const unrolledItems = [];
    for (const v of cartItems) {
      for (let i = 0; i < v.quantity; i++) {
        unrolledItems.push({
          menuItemId: v.item.id,
          quantity: 1, // Standardizing to quantity 1 for granular cooking
          notes: v.notes
        });
      }
    }

    orderMutation.mutate({
      restaurantId,
      tableId: selectedTable,
      items: unrolledItems
    });
  };

  if (menuError) return <div className="p-8 text-center text-red-500">Restaurant not found or unavailable.</div>;

  return (
    <div className="min-h-screen bg-muted/20 pb-24">
      <header className="bg-primary text-primary-foreground sticky top-0 z-10 shadow-md">
        <div className="container mx-auto p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Utensils className="h-6 w-6" />
            <span className="font-bold text-lg tracking-tight">
              {menuLoading ? "Loading..." : menuData?.restaurantName || "DineOS"}
            </span>
          </div>
          <div className="flex items-center gap-2 bg-primary-foreground/10 px-3 py-1.5 rounded-full">
            <ShoppingBag className="w-4 h-4" />
            <span className="font-semibold text-sm">{cartItems.reduce((acc, i) => acc + i.quantity, 0)} items</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-4 grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* Menu Section */}
        <div className="lg:col-span-2 space-y-8">
          {menuLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-48" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
              </div>
            </div>
          ) : (
            menuData?.categories.map(category => (
              <div key={category.id} className="scroll-mt-20">
                <h2 className="text-2xl font-bold border-b pb-2 mb-4">{category.name}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {category.menuItems.length === 0 ? (
                    <p className="text-muted-foreground italic text-sm py-4">No items currently available.</p>
                  ) : (
                    category.menuItems.map(item => (
                      <Card key={item.id} className="flex flex-row overflow-hidden hover:border-primary/50 transition-colors">
                        <div className="w-1/3 min-w-[100px] bg-muted relative">
                          {item.imageUrl ? (
                            <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                              <Utensils className="w-8 h-8" />
                            </div>
                          )}
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="font-semibold line-clamp-1">{item.name}</h3>
                            <p className="text-primary font-medium mt-1">${item.price.toFixed(2)}</p>
                          </div>
                          <div className="flex items-center justify-end mt-4">
                            {cart[item.id] ? (
                              <div className="flex items-center gap-3 bg-muted rounded-full p-1">
                                <Button size="icon" variant="ghost" className="h-6 w-6 rounded-full" onClick={() => removeFromCart(item.id)}>
                                  <Minus className="h-3 w-3" />
                                </Button>
                                <span className="text-sm font-medium w-4 text-center">{cart[item.id].quantity}</span>
                                <Button size="icon" variant="ghost" className="h-6 w-6 rounded-full" onClick={() => addToCart(item)}>
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <Button size="sm" onClick={() => addToCart(item)} className="rounded-full px-4 font-semibold shadow-sm">
                                Add
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart/Checkout Section */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 shadow-lg border-primary/20">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="flex justify-between items-center text-xl">
                <span>Your Order</span>
                <Badge variant="secondary" className="font-semibold">
                  ${grandTotal.toFixed(2)}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[50vh] overflow-y-auto p-4 space-y-4">
                {cartItems.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8 flex flex-col items-center">
                    <ShoppingBag className="h-12 w-12 opacity-20 mb-3" />
                    <p>Your bag is empty.</p>
                    <p className="text-sm mt-1">Add items from the menu to get started.</p>
                  </div>
                ) : (
                  cartItems.map((v) => (
                    <div key={v.item.id} className="flex flex-col gap-2 pb-4 border-b last:border-0 last:pb-0">
                      <div className="flex justify-between font-medium">
                        <span className="line-clamp-1 flex-1">{v.quantity}x {v.item.name}</span>
                        <span className="ml-4">${(v.item.price * v.quantity).toFixed(2)}</span>
                      </div>
                      <Input
                        placeholder="Special requests? (e.g. No onions)"
                        value={v.notes}
                        onChange={(e) => updateNotes(v.item.id, e.target.value)}
                        className="h-8 text-xs bg-muted/50"
                      />
                    </div>
                  ))
                )}
              </div>

              <div className="bg-muted/30 p-4 border-t space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Select your table</label>
                  <Select value={selectedTable} onValueChange={setSelectedTable}>
                    <SelectTrigger className="w-full bg-background font-semibold">
                      <SelectValue placeholder="Where are you seated?" />
                    </SelectTrigger>
                    <SelectContent>
                      {tablesLoading ? (
                        <SelectItem value="loading" disabled>Loading tables...</SelectItem>
                      ) : (
                        tablesData?.map(t => (
                          <SelectItem key={t.id} value={t.id}>Table {t.tableNumber}</SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {cartItems.length > 0 && (
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Taxes & Fees (5%)</span>
                      <span>${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base border-t pt-1.5 mt-1.5">
                      <span>Total</span>
                      <span>${grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                <Button
                  className="w-full h-12 text-lg font-bold shadow-md"
                  disabled={cartItems.length === 0 || !selectedTable || orderMutation.isPending}
                  onClick={handlePlaceOrder}
                >
                  {orderMutation.isPending ? "Sending to Kitchen..." : (
                    <>
                      <Send className="mr-2 h-5 w-5" />
                      Place Order
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Ensure Badge is imported (Added inline to fix build issue silently if needed)
import { Badge } from "@/components/ui/badge";
