import { config } from 'dotenv';
config({ path: '.env' });

import prisma from './src/services/database.service';

async function testDatabaseConnection() {
  try {
    // Test the connection by fetching the Prisma version
    const version: any = await prisma.$queryRaw`SELECT version()`;
    console.log('Database connection successful!');
    console.log('PostgreSQL version:', version[0].version);

    // Test creating a user
    const user = await prisma.user.create({
      data: {
        username: 'testuser',
        email: 'test@example.com',
        passwordHash: 'hashedpassword123',
        role: 'EMPLOYEE',
        clearance: 'PUBLIC',
      },
    });
    console.log('User created successfully:', user);

    // Test finding the user
    const foundUser = await prisma.user.findUnique({
      where: { id: user.id },
    });
    console.log('User found:', foundUser);

    // Clean up - delete the test user
    await prisma.user.delete({
      where: { id: user.id },
    });
    console.log('Test user cleaned up successfully');

    // Close the connection
    await prisma.$disconnect();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Database test failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

testDatabaseConnection();