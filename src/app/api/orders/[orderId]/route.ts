import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

const prisma = new PrismaClient();

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const token = req.cookies.get("dineos_auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const auth = await verifyToken(token);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
        restaurantId: auth.restaurantId as string, // Ensure tenant isolation
      },
      include: {
        table: true,
        waiter: { select: { id: true, name: true } },
        orderItems: { include: { menuItem: true } },
        restaurant: true, // Fetch restaurant details for the invoice header
      }
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Error fetching single order:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
