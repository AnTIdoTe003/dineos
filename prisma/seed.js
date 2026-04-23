/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create restaurant
  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'The Grand Continental',
      email: 'contact@grandcontinental.com',
      phone: '+1 234 567 890',
      address: '123 Main Street, City',
    },
  });

  console.log(`Created Restaurant: ${restaurant.name}`);

  // Hashed password for admin (password: "admin123")
  const hashedPassword = await bcrypt.hash('admin123', 10);

  // Create admin user
  const admin = await prisma.user.create({
    data: {
      restaurantId: restaurant.id,
      name: 'Super Admin',
      email: 'admin@grandcontinental.com',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  console.log(`Created Admin User: ${admin.email}`);
  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
