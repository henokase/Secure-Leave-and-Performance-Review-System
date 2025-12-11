import { Request, Response } from 'express';
import { LeaveService } from '../services/leave.service';
import logger from '../services/logger.service';

const leaveService = new LeaveService();

export class LeaveController {
  // Create a new leave request
  async createLeave(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId; // Get userId from authenticated user
      const leaveData = req.body;
      
      // Basic validation
      if (!leaveData.startDate || !leaveData.endDate || !leaveData.reason) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Start date, end date, and reason are required' 
        });
        return;
      }
      
      // Validate dates
      const startDate = new Date(leaveData.startDate);
      const endDate = new Date(leaveData.endDate);
      
      if (startDate >= endDate) {
        res.status(400).json({ 
          status: 'error', 
          message: 'End date must be after start date' 
        });
        return;
      }
      
      const leave = await leaveService.createLeave(userId, leaveData);
      
      logger.info('Leave request created', { userId, leaveId: leave.id });
      res.status(201).json({
        status: 'success',
        message: 'Leave request created successfully',
        data: { leave },
      });
    } catch (error: any) {
      logger.error('Create leave error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: error.message || 'Internal server error' 
      });
    }
  }

  // Get all leaves for the authenticated user
  async getMyLeaves(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId; // Get userId from authenticated user
      
      const leaves = await leaveService.getLeavesByUser(userId);
      
      logger.info('User leaves retrieved', { userId, count: leaves.length });
      res.status(200).json({
        status: 'success',
        message: 'Leaves retrieved successfully',
        data: { leaves },
      });
    } catch (error: any) {
      logger.error('Get leaves error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Get a specific leave by ID
  async getLeaveById(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      // Use resource attached by middleware (fetchLeaveResource)
      const leave = (req as any).resource;
      
      if (!leave) {
        logger.warn('Leave not found (resource not attached)', { userId, leaveId: id });
        res.status(404).json({ 
          status: 'error', 
          message: 'Leave not found' 
        });
        return;
      }
      
      // Check if user is authorized to view this leave
      if (leave.userId !== userId) {
        logger.warn('Unauthorized access to leave', { userId, leaveId: id });
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to view this leave' 
        });
        return;
      }
      
      logger.info('Leave retrieved', { userId, leaveId: id });
      res.status(200).json({
        status: 'success',
        message: 'Leave retrieved successfully',
        data: { leave },
      });
    } catch (error: any) {
      logger.error('Get leave error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Update a leave request (only if pending)
  async updateLeave(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      const leaveData = req.body;
      
      const leave = await leaveService.updateLeave(id, userId, leaveData);
      
      logger.info('Leave updated', { userId, leaveId: id });
      res.status(200).json({
        status: 'success',
        message: 'Leave updated successfully',
        data: { leave },
      });
    } catch (error: any) {
      const userId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      logger.error('Update leave error', { error: error.message, stack: error.stack });
      
      if (error.message === 'Leave not found') {
        logger.warn('Leave not found for update', { userId, leaveId: id });
        res.status(404).json({ 
          status: 'error', 
          message: 'Leave not found' 
        });
        return;
      }
      
      if (error.message === 'Unauthorized') {
        logger.warn('Unauthorized leave update', { userId, leaveId: id });
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to update this leave' 
        });
        return;
      }
      
      if (error.message.includes('Cannot update')) {
        logger.warn('Cannot update leave', { userId, leaveId: id, reason: error.message });
        res.status(400).json({ 
          status: 'error', 
          message: error.message 
        });
        return;
      }
      
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Delete a leave request (only if pending)
  async deleteLeave(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      const leave = await leaveService.deleteLeave(id, userId);
      
      logger.info('Leave deleted', { userId, leaveId: id });
      res.status(200).json({
        status: 'success',
        message: 'Leave deleted successfully',
        data: { leave },
      });
    } catch (error: any) {
      const userId = (req as any).user.userId; // Get userId from authenticated user
      const { id } = req.params;
      
      logger.error('Delete leave error', { error: error.message, stack: error.stack });
      
      if (error.message === 'Leave not found') {
        logger.warn('Leave not found for deletion', { userId, leaveId: id });
        res.status(404).json({ 
          status: 'error', 
          message: 'Leave not found' 
        });
        return;
      }
      
      if (error.message === 'Unauthorized') {
        logger.warn('Unauthorized leave deletion', { userId, leaveId: id });
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to delete this leave' 
        });
        return;
      }
      
      if (error.message.includes('Cannot delete')) {
        logger.warn('Cannot delete leave', { userId, leaveId: id, reason: error.message });
        res.status(400).json({ 
          status: 'error', 
          message: error.message 
        });
        return;
      }
      
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Get pending leaves for approval (for managers/HR)
  async getPendingLeaves(req: Request, res: Response): Promise<void> {
    try {
      const user = (req as any).user;
      let leaves = await leaveService.getPendingLeaves();
      if (user?.role === 'MANAGER' && user.department) {
        leaves = leaves.filter((leave: any) => leave.user?.department === user.department);
      }
      logger.info('Pending leaves retrieved', { count: leaves.length });
      res.status(200).json({
        status: 'success',
        message: 'Pending leaves retrieved successfully',
        data: { leaves },
      });
    } catch (error: any) {
      logger.error('Get pending leaves error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Approve or reject a leave request
  async processLeave(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { action } = req.body;
      const approvedByUserId = (req as any).user.userId; // Get userId from authenticated user
      
      // Validate action
      if (action !== 'APPROVED' && action !== 'REJECTED') {
        res.status(400).json({ 
          status: 'error', 
          message: 'Action must be either APPROVED or REJECTED' 
        });
        return;
      }
      
      const leave = await leaveService.processLeave(id, approvedByUserId, action);
      
      logger.info('Leave processed', { leaveId: id, action, approvedByUserId });
      res.status(200).json({
        status: 'success',
        message: `Leave request ${action.toLowerCase()} successfully`,
        data: { leave },
      });
    } catch (error: any) {
      const { id } = req.params;
      
      logger.error('Process leave error', { error: error.message, stack: error.stack });
      
      if (error.message === 'Leave not found') {
        logger.warn('Leave not found for processing', { leaveId: id });
        res.status(404).json({ 
          status: 'error', 
          message: 'Leave not found' 
        });
        return;
      }
      
      if (error.message.includes('already been processed')) {
        logger.warn('Leave already processed', { leaveId: id, reason: error.message });
        res.status(400).json({ 
          status: 'error', 
          message: error.message 
        });
        return;
      }
      
      if (error.message === 'Cannot approve or reject your own leave request') {
        logger.warn('Self-approval attempt blocked', { leaveId: id, userId: (req as any).user?.userId });
        res.status(400).json({
          status: 'error',
          message: error.message,
        });
        return;
      }
      
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
}
