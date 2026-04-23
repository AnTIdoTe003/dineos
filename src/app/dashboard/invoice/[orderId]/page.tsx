"use client";

import { useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useReactToPrint } from "react-to-print";
import { useOrder } from "@/hooks/use-orders";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Printer, ArrowLeft } from "lucide-react";
import { format } from "date-fns";

export default function InvoicePage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.orderId as string;

  const { data: order, isLoading } = useOrder(orderId);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Invoice_${orderId?.slice(-6)}`,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 p-8 items-center">
        <Skeleton className="h-[600px] w-full max-w-md rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <h2 className="text-xl font-bold">Order Not Found</h2>
        <Button variant="link" onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 items-center pb-12">
      <div className="w-full max-w-md flex justify-between items-center mt-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <Button onClick={() => handlePrint()}>
          <Printer className="w-4 h-4 mr-2" /> Print Receipt
        </Button>
      </div>

      {/* Printable Area */}
      <Card className="w-full max-w-md bg-white text-black shadow-lg rounded-none sm:rounded-xl overflow-hidden border">
        <CardContent className="p-8 pb-12" ref={printRef}>
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold uppercase tracking-tight">
              {order.restaurant?.name || "DineOS Restaurant"}
            </h1>
            {order.restaurant?.address && (
              <p className="text-sm text-gray-500 mt-1">{order.restaurant.address}</p>
            )}
            {order.restaurant?.phone && (
              <p className="text-sm text-gray-500">{order.restaurant.phone}</p>
            )}
            <div className="mt-4 text-xs text-gray-400 space-y-1">
              <p>Receipt / Tax Invoice</p>
              <p>{format(new Date(order.createdAt), "PPpp")}</p>
            </div>
          </div>

          <div className="flex justify-between items-end border-y border-dashed border-gray-300 py-3 mb-4 text-sm font-medium">
            <div>
              <p>Order: #{order.id.slice(-6).toUpperCase()}</p>
              <p className="mt-1">Table: {order.table?.tableNumber || "N/A"}</p>
            </div>
            <div className="text-right">
              <p>Waiter: {order.waiter?.name.split(" ")[0] || "Staff"}</p>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-xs font-bold text-gray-500 uppercase pb-2 border-b">
              <span>Item</span>
              <span>Total</span>
            </div>

            {order.orderItems.map((item) => (
              <div key={item.id} className="flex justify-between text-sm py-1">
                <div className="flex flex-col">
                  <span className="font-medium">{item.quantity}x {item.menuItem.name}</span>
                  <span className="text-xs text-gray-500">@ ₹{item.price.toFixed(2)} ea</span>
                </div>
                <span className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-gray-300 border-b py-4 mb-6 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{order.subtotal.toFixed(2)}</span>
            </div>

            {order.discount > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Discount</span>
                <span>-₹{order.discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-gray-600">
              <span>Tax (5%)</span>
              <span>₹{order.tax.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between items-center text-lg font-bold">
            <span>TOTAL</span>
            <span>₹{order.total.toFixed(2)}</span>
          </div>

          <div className="mt-2 text-right text-xs text-gray-500">
            Status: {order.status}
          </div>

          <div className="mt-12 text-center text-sm font-medium text-gray-500">
            <p>Thank you for dining with us!</p>
            <p className="text-xs mt-1">Please come again</p>
          </div>
        </CardContent>
      </Card>

      {/* Global styles for printing */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { margin: 0; size: auto; }
        }
      `}} />
    </div>
  );
}
