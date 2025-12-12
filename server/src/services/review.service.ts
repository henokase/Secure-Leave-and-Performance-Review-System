import prisma from './database.service';
import { PerformanceReview } from '../generated/prisma/client';

export class ReviewService {
  // Get all reviews (admin/manager/hr only)
  async getAllReviews(userRole: string, userDepartment?: string | null): Promise<PerformanceReview[]> {
    const where: any = {};
    
    // Managers can only see reviews for employees in their own department
    if (userRole === 'MANAGER' && userDepartment) {
      where.employee = {
        department: userDepartment,
      };
    }
    // HR and ADMIN can see all reviews (no filter)

    return await prisma.performanceReview.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            username: true,
            email: true,
            department: true,
          },
        },
        reviewer: {
          select: {
            id: true,
            username: true,
            email: true,
            department: true,
          },
        },
      },
    });
  }

  // Create a new performance review
  async createReview(reviewerId: string, reviewData: any): Promise<PerformanceReview> {
    const [reviewer, employee] = await Promise.all([
      prisma.user.findUnique({
        where: { id: reviewerId },
        select: { id: true, role: true, department: true },
      }),
      prisma.user.findUnique({
        where: { id: reviewData.employeeId },
        select: { id: true, department: true },
      }),
    ]);

    if (!reviewer || !employee) {
      throw new Error('Reviewer or employee not found');
    }

    if (reviewerId === reviewData.employeeId) {
      throw new Error('Cannot write a review for yourself');
    }

    if (
      reviewer.role === 'MANAGER' &&
      reviewer.department &&
      employee.department &&
      reviewer.department !== employee.department
    ) {
      throw new Error('Managers can only write reviews for employees in their own department');
    }

    return await prisma.performanceReview.create({
      data: {
        ...reviewData,
        reviewerId,
      },
    });
  }

  // Get all reviews written by a user
  async getReviewsByReviewer(reviewerId: string): Promise<PerformanceReview[]> {
    return await prisma.performanceReview.findMany({
      where: { reviewerId },
      orderBy: { createdAt: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            username: true,
            email: true,
            department: true,
          },
        },
      },
    });
  }

  // Get all reviews for an employee
  async getReviewsByEmployee(employeeId: string): Promise<PerformanceReview[]> {
    return await prisma.performanceReview.findMany({
      where: { employeeId },
      orderBy: { createdAt: 'desc' },
      include: {
        reviewer: {
          select: {
            id: true,
            username: true,
            email: true,
            department: true,
          },
        },
      },
    });
  }

  // Get a specific review by ID
  async getReviewById(reviewId: string): Promise<PerformanceReview | null> {
    return await prisma.performanceReview.findUnique({
      where: { id: reviewId },
      include: {
        employee: {
          select: {
            id: true,
            username: true,
            email: true,
            department: true,
          },
        },
        reviewer: {
          select: {
            id: true,
            username: true,
            email: true,
            department: true,
          },
        },
      },
    });
  }

  // Get candidate users that the given reviewer is allowed to review
  async getReviewCandidates(options: {
    reviewerId: string;
    role: string;
    department?: string | null;
    search?: string;
  }): Promise<any[]> {
    const { reviewerId, role, department, search } = options;

    const where: any = {
      // Cannot review yourself
      id: { not: reviewerId },
      // Never review ADMIN users
      role: { not: 'ADMIN' },
    };

    // Managers can only review users in their own department
    if (role === 'MANAGER' && department) {
      where.department = department;
    }

    if (search && search.trim()) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    return prisma.user.findMany({
      where,
      orderBy: { username: 'asc' },
      select: {
        id: true,
        username: true,
        email: true,
        department: true,
        role: true,
      },
    });
  }

  // Update a performance review (only by the original reviewer)
  async updateReview(reviewId: string, reviewerId: string, reviewData: any): Promise<PerformanceReview> {
    // First, check if the review exists and was created by the reviewer
    const review = await this.getReviewById(reviewId);
    
    if (!review) {
      throw new Error('Review not found');
    }
    
    if (review.reviewerId !== reviewerId) {
      throw new Error('Unauthorized');
    }
    
    return await prisma.performanceReview.update({
      where: { id: reviewId },
      data: reviewData,
    });
  }

  // Delete a performance review (only by the original reviewer)
  async deleteReview(reviewId: string, reviewerId: string): Promise<PerformanceReview> {
    // First, check if the review exists and was created by the reviewer
    const review = await this.getReviewById(reviewId);
    
    if (!review) {
      throw new Error('Review not found');
    }
    
    if (review.reviewerId !== reviewerId) {
      throw new Error('Unauthorized');
    }
    
    return await prisma.performanceReview.delete({
      where: { id: reviewId },
    });
  }
}