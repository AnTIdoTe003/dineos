import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { NextRequest } from "next/server";

const prisma = new PrismaClient();

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ restaurantId: string }> }
) {
  try {
    const { restaurantId } = await params;

    const tables = await prisma.table.findMany({
      where: { restaurantId },
      orderBy: { tableNumber: "asc" }
    });

    return NextResponse.json(tables);
  } catch (error) {
    console.error("Error fetching public tables:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
