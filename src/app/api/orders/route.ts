import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

const prisma = new PrismaClient();

async function getAuth(req: NextRequest) {
  const token = req.cookies.get("dineos_auth_token")?.value;
  if (!token) return null;
  return await verifyToken(token);
}

// Get all non-completed orders for the KDS / Dashboard
export async function GET(req: NextRequest) {
  try {
    const auth = await getAuth(req);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const orders = await prisma.order.findMany({
      where: {
        restaurantId: auth.restaurantId as string,
        status: { not: "PAID" }
      },
      include: {
        table: true,
        waiter: { select: { id: true, name: true } },
        orderItems: { include: { menuItem: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// Create a new order (Waiter POS)
export async function POST(req: NextRequest) {
  try {
    const auth = await getAuth(req);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { tableId, items } = await req.json();

    if (!tableId || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Invalid order data" }, { status: 400 });
    }

    // Calculate totals
    let subtotal = 0;
    const orderItemsData = items.map((item: { menuItemId: string, quantity: number, price: number, notes?: string }) => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;
      return {
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: item.price,
        notes: item.notes || null,
        status: "PENDING" as const
      };
    });

    const tax = subtotal * 0.05; // 5% tax example
    const total = subtotal + tax;

    // Transaction to safely create order and update table status
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          restaurantId: auth.restaurantId as string,
          tableId,
          waiterId: auth.sub as string,
          status: "CREATED",
          subtotal,
          tax,
          total,
          orderItems: {
            createMany: {
              data: orderItemsData
            }
          }
        },
        include: {
          table: true,
          orderItems: { include: { menuItem: true } }
        }
      });

      // Mark table as occupied
      await tx.table.update({
        where: { id: tableId },
        data: { status: "OCCUPIED" }
      });

      return order;
    });

    // TODO: Emit WebSocket event here to update KDS in realtime
    // global.io?.emit('new-order', result);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
