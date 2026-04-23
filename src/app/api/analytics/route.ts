import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("dineos_auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const auth = await verifyToken(token);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const restaurantId = auth.restaurantId as string;

    // Today's boundaries
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // 1. Total Revenue Today
    const todayOrders = await prisma.order.findMany({
      where: {
        restaurantId,
        status: "PAID",
        createdAt: { gte: startOfDay, lte: endOfDay }
      },
      select: { total: true }
    });
    const totalRevenueToday = todayOrders.reduce((sum, order) => sum + order.total, 0);

    // 2. Orders Today (Count of all orders created today regardless of status)
    const ordersCountToday = await prisma.order.count({
      where: {
        restaurantId,
        createdAt: { gte: startOfDay, lte: endOfDay }
      }
    });

    // 3. Active Tables
    const activeTablesCount = await prisma.table.count({
      where: {
        restaurantId,
        status: { in: ["OCCUPIED", "RESERVED"] }
      }
    });

    // Total Tables
    const totalTablesCount = await prisma.table.count({
      where: { restaurantId }
    });

    // 4. Staff Count (Admins/Waiters/Cashiers/Kitchen)
    const staffCount = await prisma.user.count({
      where: { restaurantId }
    });

    // 5. Recent Orders (Latest 5)
    const recentOrders = await prisma.order.findMany({
      where: { restaurantId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { table: true }
    });

    return NextResponse.json({
      totalRevenueToday,
      ordersCountToday,
      activeTablesCount,
      totalTablesCount,
      staffCount,
      recentOrders
    });

  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
