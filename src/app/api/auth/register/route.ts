import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "@/lib/auth";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { restaurantName, userName, email, password } = await req.json();

    if (!restaurantName || !userName || !email || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    // Hash the password
    const hashedPassword = await hashPassword(password);

    // Create the restaurant and the admin user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const restaurant = await tx.restaurant.create({
        data: {
          name: restaurantName,
        },
      });

      const user = await tx.user.create({
        data: {
          restaurantId: restaurant.id,
          name: userName,
          email,
          password: hashedPassword,
          role: "ADMIN",
        },
      });

      return { restaurant, user };
    });

    return NextResponse.json({
      message: "Registration successful",
      restaurant: result.restaurant,
      user: { id: result.user.id, email: result.user.email, role: result.user.role }
    }, { status: 201 });

  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
