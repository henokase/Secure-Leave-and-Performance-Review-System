import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import type { User } from '../src/generated/prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');
  console.log('ℹ️  NOTE: This seed script preserves existing data');
  console.log('ℹ️  It will ADD new test data without deleting existing records');
  console.log('ℹ️  Duplicate users will be skipped automatically\n');

  // Hash password function
  const hashPassword = async (password: string): Promise<string> => {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  };

  // Create users with different roles
  const userDatas = [
    {
      username: 'admin',
      email: 'admin@company.com',
      passwordHash: await hashPassword('Admin123!'),
      role: 'ADMIN' as const,
      department: null,
      clearance: 'CONFIDENTIAL' as const,
    },
    {
      username: 'hrmanager',
      email: 'hr@company.com',
      passwordHash: await hashPassword('Hr123!'),
      role: 'HR' as const,
      department: 'HR',
      clearance: 'CONFIDENTIAL' as const,
    },
    {
      username: 'john_manager',
      email: 'john.manager@company.com',
      passwordHash: await hashPassword('Manager123!'),
      role: 'MANAGER' as const,
      department: 'Engineering',
      clearance: 'INTERNAL' as const,
    },
    {
      username: 'jane_manager',
      email: 'jane.manager@company.com',
      passwordHash: await hashPassword('Manager123!'),
      role: 'MANAGER' as const,
      department: 'Marketing',
      clearance: 'INTERNAL' as const,
    },
    {
      username: 'alice_employee',
      email: 'alice@company.com',
      passwordHash: await hashPassword('Employee123!'),
      role: 'EMPLOYEE' as const,
      department: 'Engineering',
      clearance: 'PUBLIC' as const,
    },
    {
      username: 'bob_employee',
      email: 'bob@company.com',
      passwordHash: await hashPassword('Employee123!'),
      role: 'EMPLOYEE' as const,
      department: 'Marketing',
      clearance: 'PUBLIC' as const,
    },
    {
      username: 'charlie_employee',
      email: 'charlie@company.com',
      passwordHash: await hashPassword('Employee123!'),
      role: 'EMPLOYEE' as const,
      department: 'Sales',
      clearance: 'PUBLIC' as const,
    },
  ];

  console.log('Creating users...');
  const createdUsers: User[] = [];
  for (const userData of userDatas) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { username: userData.username }
    });
    
    if (existingUser) {
      console.log(`User ${userData.username} already exists, skipping creation`);
      createdUsers.push(existingUser);
    } else {
      const user = await prisma.user.create({ data: userData });
      createdUsers.push(user);
      console.log(`Created user: ${user.username} (${user.role})`);
    }
  }

  // Create leave requests
  console.log('Creating leave requests...');
  const leaveRequests = [
    {
      userId: createdUsers[4].id, // alice_employee
      startDate: new Date('2025-12-01'),
      endDate: new Date('2025-12-05'),
      reason: 'Annual vacation',
      status: 'PENDING' as const,
    },
    {
      userId: createdUsers[5].id, // bob_employee
      startDate: new Date('2025-12-10'),
      endDate: new Date('2025-12-12'),
      reason: 'Medical appointment',
      status: 'APPROVED' as const,
      approvedBy: createdUsers[3].id, // jane_manager
    },
    {
      userId: createdUsers[6].id, // charlie_employee
      startDate: new Date('2025-12-15'),
      endDate: new Date('2025-12-20'),
      reason: 'Family emergency',
      status: 'REJECTED' as const,
      approvedBy: createdUsers[2].id, // john_manager
    },
    {
      userId: createdUsers[4].id, // alice_employee
      startDate: new Date('2025-12-25'),
      endDate: new Date('2026-01-02'),
      reason: 'Christmas and New Year break',
      status: 'PENDING' as const,
    },
  ];

  for (const leaveData of leaveRequests) {
    const leave = await prisma.leave.create({ data: leaveData });
    const user = createdUsers.find(u => u.id === leaveData.userId);
    console.log(`Created leave request for ${user?.username}: ${leave.reason}`);
  }

  // Create performance reviews
  console.log('Creating performance reviews...');
  const performanceReviews = [
    {
      employeeId: createdUsers[4].id, // alice_employee
      reviewerId: createdUsers[2].id, // john_manager
      rating: 4,
      comments: 'Alice has shown excellent technical skills and teamwork. She consistently delivers quality code on time.',
    },
    {
      employeeId: createdUsers[5].id, // bob_employee
      reviewerId: createdUsers[3].id, // jane_manager
      rating: 3,
      comments: 'Bob is reliable and meets expectations. Could improve on proactive communication with the team.',
    },
    {
      employeeId: createdUsers[6].id, // charlie_employee
      reviewerId: createdUsers[3].id, // jane_manager
      rating: 5,
      comments: 'Outstanding performance this quarter. Exceeded sales targets and brought in 3 new major clients.',
    },
  ];

  for (const reviewData of performanceReviews) {
    const review = await prisma.performanceReview.create({ data: reviewData });
    const employee = createdUsers.find(u => u.id === reviewData.employeeId);
    const reviewer = createdUsers.find(u => u.id === reviewData.reviewerId);
    console.log(`Created performance review for ${employee?.username} by ${reviewer?.username}: Rating ${reviewData.rating}`);
  }

  console.log('\n✅ Seed data created successfully!');
  console.log('✅ Existing data has been preserved');
  console.log('✅ New test users and sample data added to the database');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });