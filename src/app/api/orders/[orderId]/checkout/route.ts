import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

const prisma = new PrismaClient();

// Handle checkout for a specific order
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const token = req.cookies.get("dineos_auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const auth = await verifyToken(token);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { paymentMethod, discountPercent } = await req.json();

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { table: true }
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status === "PAID") {
      return NextResponse.json({ error: "Order already paid" }, { status: 400 });
    }

    // Recalculate if discount is applied
    let finalTotal = order.total;
    let finalDiscount = 0;
    if (discountPercent && discountPercent > 0) {
      finalDiscount = order.subtotal * (discountPercent / 100);
      const newSubtotal = order.subtotal - finalDiscount;
      const newTax = newSubtotal * 0.05; // Base 5% tax or logic here
      finalTotal = newSubtotal + newTax;
    }

    // Transaction to update Order STATUS, create Payment record, and free up Table
    const result = await prisma.$transaction(async (tx) => {
      // 1. Mark Order as PAID and update totals
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status: "PAID",
          discount: finalDiscount,
          total: finalTotal
        }
      });

      // 2. Create Payment Record
      await tx.payment.create({
        data: {
          orderId: orderId,
          amount: finalTotal,
          method: paymentMethod || "CASH",
          status: "COMPLETED"
        }
      });

      // 3. Free up Table
      if (order.tableId) {
        await tx.table.update({
          where: { id: order.tableId },
          data: { status: "AVAILABLE" }
        });
      }

      return updatedOrder;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error processing checkout:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
