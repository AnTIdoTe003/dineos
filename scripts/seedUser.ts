import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const restaurant = await prisma.restaurant.create({
    data: {
      name: "DineOS Test Restaurant",
    }
  });

  const password = await bcrypt.hash("admin123", 10);

  const user = await prisma.user.create({
    data: {
      restaurantId: restaurant.id,
      name: "Admin User",
      email: "admin@dineos.com",
      password: password,
      role: "ADMIN",
    }
  });

  console.log("Created user:", user.email, "Password: admin123");
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
