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

    const url = new URL(req.url);
    const categoryId = url.searchParams.get("categoryId");

    const whereClause: Record<string, string> = { restaurantId: auth.restaurantId as string };
    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    const items = await prisma.menuItem.findMany({
      where: whereClause,
      include: { category: true },
      orderBy: { name: "asc" }
    });

    return NextResponse.json(items);
  } catch (error) {
    console.error("Error fetching menu items:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuth(req);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { name, price, categoryId, description, isAvailable } = await req.json();

    if (!name || price === undefined || !categoryId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const item = await prisma.menuItem.create({
      data: {
        name,
        price: parseFloat(price),
        categoryId,
        description,
        isAvailable: isAvailable ?? true,
        restaurantId: auth.restaurantId as string,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error("Error creating menu item:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
