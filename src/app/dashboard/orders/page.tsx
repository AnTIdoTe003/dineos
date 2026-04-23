"use client";

import { useState } from "react";
import { useCategories, useMenuItems } from "@/hooks/use-menu";
import { useTables } from "@/hooks/use-table";
import { useCreateOrder } from "@/hooks/use-orders";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShoppingCart, Plus, Minus, Info } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";

interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export default function WaiterPOSPage() {
  const { data: categories, isLoading: isCatsLoading } = useCategories();
  const { data: menuItems, isLoading: isItemsLoading } = useMenuItems();
  const { data: tables, isLoading: isTablesLoading } = useTables();
  const createOrder = useCreateOrder();

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);

  // Derived state
  const availableTables = tables?.filter(t => t.status === "AVAILABLE" || t.status === "OCCUPIED") || [];
  const filteredItems = activeCategory === "all"
    ? menuItems
    : menuItems?.filter(i => i.categoryId === activeCategory);

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartTax = cartSubtotal * 0.05;
  const cartTotal = cartSubtotal + cartTax;

  const addToCart = (item: { id: string; name: string; price: number; isAvailable: boolean }) => {
    if (!item.isAvailable) return;

    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id);
      if (existing) {
        return prev.map(i => i.menuItemId === item.id
          ? { ...i, quantity: i.quantity + 1 }
          : i
        );
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.menuItemId !== id) return item;
      const newQuantity = Math.max(0, item.quantity + delta);
      return { ...item, quantity: newQuantity };
    }).filter(item => item.quantity > 0));
  };

  const handleSubmitOrder = async () => {
    if (!selectedTable) {
      toast.error("Please select a table before dispatching the order.");
      return;
    }
    if (cart.length === 0) {
      toast.error("Cart is empty.");
      return;
    }

    createOrder.mutate({
      tableId: selectedTable,
      items: cart
    }, {
      onSuccess: () => {
        setCart([]);
        setSelectedTable("");
      }
    });
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 flex-col lg:flex-row">
      {/* Left side: Menu Selection */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden border p-4 bg-card rounded-xl">
        {/* Categories Navbar */}
        <div className="flex gap-2 pb-2 overflow-x-auto shrink-0 custom-scrollbar">
          <Button
            variant={activeCategory === "all" ? "default" : "secondary"}
            className="rounded-full whitespace-nowrap"
            onClick={() => setActiveCategory("all")}
          >
            All Items
          </Button>
          {!isCatsLoading && categories?.map(cat => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.id ? "default" : "secondary"}
              className="rounded-full whitespace-nowrap"
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.name}
            </Button>
          ))}
        </div>

        {/* Menu Grid */}
        <ScrollArea className="flex-1 pr-4">
          {isItemsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
              {filteredItems?.map(item => (
                <Card
                  key={item.id}
                  className={`cursor-pointer hover:border-primary transition-all overflow-hidden flex flex-col ${!item.isAvailable && "opacity-50 pointer-events-none"}`}
                  onClick={() => addToCart(item)}
                >
                  <div className="h-24 bg-muted flex items-center justify-center shrink-0 relative">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                    ) : (
                      <Info className="h-8 w-8 text-muted-foreground/30" />
                    )}
                  </div>
                  <CardHeader className="p-3 pb-1">
                    <CardTitle className="text-base line-clamp-1">{item.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-0 mt-auto flex justify-between items-center text-sm">
                    <span className="font-semibold">₹{item.price.toFixed(2)}</span>
                    {!item.isAvailable && <Badge variant="destructive" className="text-[10px] px-1">Out</Badge>}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Right side: Cart & Checkout */}
      <div className="w-full lg:w-[400px] flex flex-col gap-4 shrink-0 h-full">
        <Card className="flex-1 flex flex-col overflow-hidden shadow-md border-primary/20">
          <CardHeader className="bg-muted/30 pb-4 border-b">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Current Order
              </CardTitle>
              <Badge variant={cart.length > 0 ? "default" : "secondary"}>
                {cart.reduce((s, i) => s + i.quantity, 0)} Items
              </Badge>
            </div>

            {/* Table Selection Dropdown */}
            <div className="mt-4 pt-2 border-t">
              <label className="text-xs text-muted-foreground font-medium mb-1.5 block">Select Table</label>
              <Select value={selectedTable} onValueChange={setSelectedTable} disabled={isTablesLoading}>
                <SelectTrigger className="w-full border-primary/30 focus:ring-primary">
                  <SelectValue placeholder="Select Table (Required)" />
                </SelectTrigger>
                <SelectContent>
                  {availableTables.map(t => (
                    <SelectItem key={t.id} value={t.id}>
                      Table {t.tableNumber} {t.status === "OCCUPIED" && "(Adding to existing)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>

          <CardContent className="flex-1 p-0 overflow-hidden">
            <ScrollArea className="h-full">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 text-center gap-2 min-h-[250px]">
                  <ShoppingCart className="h-10 w-10 opacity-20" />
                  <p className="text-sm">Cart is empty. Select items to begin.</p>
                </div>
              ) : (
                <div className="flex flex-col">
                  {cart.map((item) => (
                    <div key={item.menuItemId} className="flex flex-col p-4 border-b hover:bg-muted/10 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium text-sm leading-tight pr-4">{item.name}</span>
                        <span className="font-semibold text-sm whitespace-nowrap">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>

                      <div className="flex items-center justify-between mt-1">
                        {/* Waiter Notes Input */}
                        <Input
                          value={item.notes || ""}
                          onChange={(e) => {
                            setCart(prev => prev.map(i => i.menuItemId === item.menuItemId ? { ...i, notes: e.target.value } : i))
                          }}
                          placeholder="Add note..."
                          className="h-7 text-xs w-[140px] px-2 bg-transparent border-dashed"
                        />

                        {/* Quantity Controls */}
                        <div className="flex items-center bg-muted/50 rounded-lg p-0.5 border">
                          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md hover:bg-background" onClick={() => updateQuantity(item.menuItemId, -1)}>
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md hover:bg-background" onClick={() => updateQuantity(item.menuItemId, 1)}>
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>

          <CardFooter className="flex-col p-0 border-t bg-muted/20">
            <div className="w-full p-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax (5%)</span>
                <span>₹{cartTax.toFixed(2)}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">₹{cartTotal.toFixed(2)}</span>
              </div>
            </div>
            <div className="w-full p-4 pt-0">
              <Button
                className="w-full h-12 text-base font-bold shadow-md shadow-primary/20"
                disabled={cart.length === 0 || !selectedTable || createOrder.isPending}
                onClick={handleSubmitOrder}
              >
                {createOrder.isPending ? "Dispatching..." : "Dispatch to Kitchen"}
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>

    </div>
  );
}
