import { NextResponse } from "next/server";
import { PrismaClient, OrderItemStatus } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { restaurantId, tableId, items } = await req.json() as {
      restaurantId: string;
      tableId: string;
      items: { menuItemId: string, quantity: number, notes?: string }[]
    };

    if (!restaurantId || !tableId || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields or empty cart" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: { restaurantId, tableId, status: "CREATED", waiterId: undefined as unknown as string }
      });

      let subtotal = 0;
      const orderItemsToCreate = [];

      for (const item of items) {
        const menuItem = await tx.menuItem.findUnique({ where: { id: item.menuItemId } });
        if (!menuItem) throw new Error(`Menu item not found: ${item.menuItemId}`);

        subtotal += menuItem.price * item.quantity;

        orderItemsToCreate.push({
          orderId: order.id,
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: menuItem.price,
          notes: item.notes || null,
          status: "PENDING" as OrderItemStatus
        });
      }

      await tx.orderItem.createMany({
        data: orderItemsToCreate
      });

      const tax = subtotal * 0.05;
      const total = subtotal + tax;

      const finalOrder = await tx.order.update({
        where: { id: order.id },
        data: { subtotal, tax, total }
      });

      await tx.table.update({
        where: { id: tableId },
        data: { status: "OCCUPIED" }
      });

      return finalOrder;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    console.error("Public order error:", error);
    const msg = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
