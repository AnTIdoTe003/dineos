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

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuth(req);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const tables = await prisma.table.findMany({
      where: { restaurantId: auth.restaurantId as string },
      orderBy: { tableNumber: "asc" }
    });

    return NextResponse.json(tables);
  } catch (error) {
    console.error("Error fetching tables:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuth(req);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { tableNumber, capacity } = await req.json();

    if (!tableNumber || !capacity) {
      return NextResponse.json({ error: "Table number and capacity are required" }, { status: 400 });
    }

    const table = await prisma.table.create({
      data: {
        tableNumber: String(tableNumber),
        capacity: parseInt(capacity),
        restaurantId: auth.restaurantId as string,
        // Status defaults to AVAILABLE from Prisma schema
      },
    });

    return NextResponse.json(table, { status: 201 });
  } catch (error) {
    console.error("Error creating table:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
