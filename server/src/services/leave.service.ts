import prisma from './database.service';
import { Leave, User } from '../generated/prisma/client';

export class LeaveService {
  // Create a new leave request
  async createLeave(userId: string, leaveData: any): Promise<Leave> {
    const { startDate, endDate, ...rest } = leaveData;

    return await prisma.leave.create({
      data: {
        ...rest,
        // Convert incoming ISO date (YYYY-MM-DD) strings to Date objects for Prisma DateTime fields
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        userId,
      },
    });
  }

  // Get all leaves for a user
  async getLeavesByUser(userId: string): Promise<Leave[]> {
    return await prisma.leave.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get a specific leave by ID
  async getLeaveById(leaveId: string): Promise<Leave | null> {
    return await prisma.leave.findUnique({
      where: { id: leaveId },
      include: {
        user: {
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

  // Update a leave request (only if pending)
  async updateLeave(leaveId: string, userId: string, leaveData: any): Promise<Leave> {
    // First, check if the leave exists and belongs to the user
    const leave = await this.getLeaveById(leaveId);
    
    if (!leave) {
      throw new Error('Leave not found');
    }
    
    if (leave.userId !== userId) {
      throw new Error('Unauthorized');
    }
    
    // Only allow updates if the leave is still pending
    if (leave.status !== 'PENDING') {
      throw new Error('Cannot update leave request that is not pending');
    }
    
    const { startDate, endDate, ...rest } = leaveData;

    const data: any = { ...rest };

    if (startDate) {
      data.startDate = new Date(startDate);
    }

    if (endDate) {
      data.endDate = new Date(endDate);
    }

    return await prisma.leave.update({
      where: { id: leaveId },
      data,
    });
  }

  // Delete a leave request (only if pending)
  async deleteLeave(leaveId: string, userId: string): Promise<Leave> {
    // First, check if the leave exists and belongs to the user
    const leave = await this.getLeaveById(leaveId);
    
    if (!leave) {
      throw new Error('Leave not found');
    }
    
    if (leave.userId !== userId) {
      throw new Error('Unauthorized');
    }
    
    // Only allow deletion if the leave is still pending
    if (leave.status !== 'PENDING') {
      throw new Error('Cannot delete leave request that is not pending');
    }
    
    return await prisma.leave.delete({
      where: { id: leaveId },
    });
  }

  // Get pending leaves for approval (for managers/HR)
  async getPendingLeaves(): Promise<Leave[]> {
    return await prisma.leave.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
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

  // Approve or reject a leave request
  async processLeave(leaveId: string, approvedByUserId: string, action: 'APPROVED' | 'REJECTED'): Promise<Leave> {
    // First, check if the leave exists
    const leave = await this.getLeaveById(leaveId);
    
    if (!leave) {
      throw new Error('Leave not found');
    }
    
    // Only allow processing if the leave is still pending
    if (leave.status !== 'PENDING') {
      throw new Error('Leave request has already been processed');
    }

    // Prevent users (including managers/HR/admins) from processing their own leave requests
    if (leave.userId === approvedByUserId) {
      throw new Error('Cannot approve or reject your own leave request');
    }

    return await prisma.leave.update({
      where: { id: leaveId },
      data: {
        status: action,
        approvedBy: approvedByUserId,
      },
    });
  }
}