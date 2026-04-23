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

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: {
        categories: {
          include: {
            menuItems: {
              where: { isAvailable: true }
            }
          }
        }
      }
    });

    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    return NextResponse.json({
      restaurantName: restaurant.name,
      categories: restaurant.categories
    });
  } catch (error) {
    console.error("Error fetching public menu:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
