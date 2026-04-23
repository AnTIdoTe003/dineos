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

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuth(req);
    if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const categoryId = resolvedParams.id;
    const { name } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }

    // Verify ownership
    const existing = await prisma.menuCategory.findUnique({
      where: { id: categoryId }
    });

    if (!existing || existing.restaurantId !== auth.restaurantId) {
      return NextResponse.json({ error: "Not found or unauthorized" }, { status: 404 });
    }

    const category = await prisma.menuCategory.update({
      where: { id: categoryId },
      data: { name },
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error("Error updating category:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
