import { config } from 'dotenv';
config({ path: '.env' });

import { LeaveService } from './src/services/leave.service';
import { ReviewService } from './src/services/review.service';
import prisma from './src/services/database.service';

const leaveService = new LeaveService();
const reviewService = new ReviewService();

async function testServices() {
  try {
    console.log('Testing Leave and Review services...');
    
    // First, create test users
    console.log('Creating test users...');
    const user1 = await prisma.user.create({
      data: {
        username: 'testuser1',
        email: 'test1@example.com',
        passwordHash: 'hashedpassword123',
        role: 'EMPLOYEE',
        clearance: 'PUBLIC',
      },
    });
    
    const user2 = await prisma.user.create({
      data: {
        username: 'testuser2',
        email: 'test2@example.com',
        passwordHash: 'hashedpassword123',
        role: 'MANAGER',
        clearance: 'INTERNAL',
      },
    });
    
    console.log('Test users created:', user1.username, user2.username);
    
    // Test creating a leave request
    const leaveData = {
      startDate: new Date('2025-12-01'),
      endDate: new Date('2025-12-05'),
      reason: 'Annual leave',
      status: 'PENDING',
    };
    
    console.log('Creating a leave request...');
    const leave = await leaveService.createLeave(user1.id, leaveData);
    console.log('Leave created:', leave.id);
    
    // Test getting leaves by user
    console.log('Getting leaves by user...');
    const leaves = await leaveService.getLeavesByUser(user1.id);
    console.log('Leaves retrieved:', leaves.length);
    
    // Test creating a performance review
    const reviewData = {
      employeeId: user1.id,
      rating: 4,
      comments: 'Good performance this quarter',
    };
    
    console.log('Creating a performance review...');
    const review = await reviewService.createReview(user2.id, reviewData);
    console.log('Review created:', review.id);
    
    // Test getting reviews by reviewer
    console.log('Getting reviews by reviewer...');
    const reviewsByReviewer = await reviewService.getReviewsByReviewer(user2.id);
    console.log('Reviews by reviewer:', reviewsByReviewer.length);
    
    // Test getting reviews by employee
    console.log('Getting reviews by employee...');
    const reviewsByEmployee = await reviewService.getReviewsByEmployee(user1.id);
    console.log('Reviews by employee:', reviewsByEmployee.length);
    
    // Clean up test data
    console.log('Cleaning up test data...');
    await prisma.performanceReview.delete({ where: { id: review.id } });
    await prisma.leave.delete({ where: { id: leave.id } });
    await prisma.user.delete({ where: { id: user1.id } });
    await prisma.user.delete({ where: { id: user2.id } });
    
    console.log('All tests passed!');
    process.exit(0);
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

testServices();