"use client";

import { useState } from "react";
import { useOrders } from "@/hooks/use-orders";
import { useCheckoutOrder } from "@/hooks/use-billing";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { CreditCard, Banknote, MapPin, Receipt, Check, FileText } from "lucide-react";
import { useRouter } from "next/navigation";

export default function BillingPage() {
  const router = useRouter();
  const { data: orders, isLoading } = useOrders();
  const checkoutMutation = useCheckoutOrder();

  const [checkoutOrderId, setCheckoutOrderId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>("CREDIT_CARD");
  const [discount, setDiscount] = useState<string>("0");

  const unpaidOrders = orders?.filter(o => o.status !== "PAID") || [];

  const handleCheckoutOpen = (orderId: string) => {
    setCheckoutOrderId(orderId);
    setPaymentMethod("CREDIT_CARD");
    setDiscount("0");
  };

  const selectedOrder = unpaidOrders.find(o => o.id === checkoutOrderId);

  // Calculate potential new totals based on input discount
  const discountVal = parseFloat(discount) || 0;
  let finalSubtotal = selectedOrder?.subtotal || 0;
  let finalDiscountAmt = 0;

  if (discountVal > 0 && selectedOrder) {
    finalDiscountAmt = selectedOrder.subtotal * (discountVal / 100);
    finalSubtotal = selectedOrder.subtotal - finalDiscountAmt;
  }

  const finalTax = finalSubtotal * 0.05;
  const finalTotal = finalSubtotal + finalTax;

  const confirmCheckout = () => {
    if (!checkoutOrderId) return;

    checkoutMutation.mutate({
      orderId: checkoutOrderId,
      paymentMethod,
      discountPercent: discountVal
    }, {
      onSuccess: () => {
        setCheckoutOrderId(null);
      }
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing & Payments</h1>
          <p className="text-muted-foreground mt-1">Manage active orders and process checkouts.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          <p>Loading Active Orders...</p>
        ) : unpaidOrders.length > 0 ? (
          unpaidOrders.map(order => (
            <Card key={order.id} className="flex flex-col">
              <CardHeader className="p-4 border-b bg-muted/20">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">Table {order.table?.tableNumber}</CardTitle>
                    <CardDescription className="mt-1">Order #{order.id.slice(-6).toUpperCase()}</CardDescription>
                  </div>
                  <Badge variant={order.status === "READY" || order.status === "SERVED" ? "default" : "secondary"}>
                    {order.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 flex-1">
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground"><MapPin className="inline w-4 h-4 mr-1" /> Waiter</span>
                    <span className="font-medium">{order.waiter?.name}</span>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    {order.orderItems.map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{item.quantity}x {item.menuItem.name}</span>
                        <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-4 border-t bg-muted/10 flex-col gap-4">
                <div className="flex justify-between w-full font-bold text-lg">
                  <span>Total</span>
                  <span>₹{order.total.toFixed(2)}</span>
                </div>
                <div className="flex gap-2 w-full">
                  <Button variant="outline" className="flex-1" onClick={() => router.push(`/dashboard/invoice/${order.id}`)}>
                    <FileText className="w-4 h-4 mr-2" /> Receipt
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => handleCheckoutOpen(order.id)}
                    disabled={order.status === "CREATED"} // restrict checkout of unserved food
                  >
                    <CreditCard className="w-4 h-4 mr-2" /> Checkout
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full h-64 border-dashed border-2 rounded-xl flex flex-col items-center justify-center text-muted-foreground p-8">
            <Receipt className="w-12 h-12 mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-foreground">No Active Orders</h3>
            <p className="text-sm">There are currently no orders requiring payment.</p>
          </div>
        )}
      </div>

      {/* Checkout Dialog */}
      <Dialog open={!!checkoutOrderId} onOpenChange={open => !open && setCheckoutOrderId(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
            <DialogDescription>
              Complete the transaction for Table {selectedOrder?.table?.tableNumber}.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            {/* Order Summary */}
            <div className="bg-muted/30 p-4 rounded-lg space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{selectedOrder?.subtotal.toFixed(2)}</span>
              </div>

              {/* Discount Input */}
              <div className="flex items-center justify-between py-1">
                <span className="text-muted-foreground mr-4">Discount (%)</span>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-20 h-8 text-right"
                />
              </div>

              {finalDiscountAmt > 0 && (
                <div className="flex justify-between text-green-600 font-medium pb-1 border-b">
                  <span>Discount Applied</span>
                  <span>-₹{finalDiscountAmt.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-muted-foreground pt-1">
                <span>Tax (5%)</span>
                <span>₹{finalTax.toFixed(2)}</span>
              </div>

              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-xl pt-1">
                <span>Total Due</span>
                <span className="text-primary">₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-4">
                <Button
                  type="button"
                  variant={paymentMethod === "CREDIT_CARD" ? "default" : "outline"}
                  className="h-14 flex flex-col gap-1 items-center"
                  onClick={() => setPaymentMethod("CREDIT_CARD")}
                >
                  <CreditCard className="w-5 h-5 mb-0.5" />
                  <span className="text-xs">Card</span>
                </Button>
                <Button
                  type="button"
                  variant={paymentMethod === "CASH" ? "default" : "outline"}
                  className="h-14 flex flex-col gap-1 items-center"
                  onClick={() => setPaymentMethod("CASH")}
                >
                  <Banknote className="w-5 h-5 mb-0.5" />
                  <span className="text-xs">Cash</span>
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckoutOrderId(null)}>Cancel</Button>
            <Button onClick={confirmCheckout} disabled={checkoutMutation.isPending}>
              {checkoutMutation.isPending ? "Processing..." : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Confirm Payment
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
