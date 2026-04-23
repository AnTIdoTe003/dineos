import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

const prisma = new PrismaClient();

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const { itemId } = await params;
    const token = req.cookies.get("dineos_auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const auth = await verifyToken(token);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { status } = await req.json();

    if (!["PENDING", "COOKING", "READY", "SERVED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const item = await prisma.orderItem.update({
      where: { id: itemId },
      data: { status },
      include: { order: true }
    });

    // Determine if all items in the order are ready/served to update parent Order status
    const allItems = await prisma.orderItem.findMany({
      where: { orderId: item.orderId }
    });

    const allReadyOrServed = allItems.every(i => i.status === "READY" || i.status === "SERVED");
    if (allReadyOrServed && item.order.status !== "READY" && item.order.status !== "SERVED" && item.order.status !== "PAID") {
      await prisma.order.update({
        where: { id: item.orderId },
        data: { status: "READY" }
      });
    }

    return NextResponse.json(item);
  } catch (error) {
    console.error("Error updating item status:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
