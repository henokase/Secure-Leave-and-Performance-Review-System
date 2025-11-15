import { Request, Response } from 'express';
import { LeaveService } from '../services/leave.service';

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
      
      res.status(201).json({
        status: 'success',
        message: 'Leave request created successfully',
        data: { leave },
      });
    } catch (error: any) {
      console.error('Create leave error:', error);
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
      
      res.status(200).json({
        status: 'success',
        message: 'Leaves retrieved successfully',
        data: { leaves },
      });
    } catch (error: any) {
      console.error('Get leaves error:', error);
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
      
      const leave = await leaveService.getLeaveById(id);
      
      if (!leave) {
        res.status(404).json({ 
          status: 'error', 
          message: 'Leave not found' 
        });
        return;
      }
      
      // Check if user is authorized to view this leave
      if (leave.userId !== userId) {
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to view this leave' 
        });
        return;
      }
      
      res.status(200).json({
        status: 'success',
        message: 'Leave retrieved successfully',
        data: { leave },
      });
    } catch (error: any) {
      console.error('Get leave error:', error);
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
      
      res.status(200).json({
        status: 'success',
        message: 'Leave updated successfully',
        data: { leave },
      });
    } catch (error: any) {
      console.error('Update leave error:', error);
      
      if (error.message === 'Leave not found') {
        res.status(404).json({ 
          status: 'error', 
          message: 'Leave not found' 
        });
        return;
      }
      
      if (error.message === 'Unauthorized') {
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to update this leave' 
        });
        return;
      }
      
      if (error.message.includes('Cannot update')) {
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
      
      res.status(200).json({
        status: 'success',
        message: 'Leave deleted successfully',
        data: { leave },
      });
    } catch (error: any) {
      console.error('Delete leave error:', error);
      
      if (error.message === 'Leave not found') {
        res.status(404).json({ 
          status: 'error', 
          message: 'Leave not found' 
        });
        return;
      }
      
      if (error.message === 'Unauthorized') {
        res.status(403).json({ 
          status: 'error', 
          message: 'Unauthorized to delete this leave' 
        });
        return;
      }
      
      if (error.message.includes('Cannot delete')) {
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
      // In a real implementation, we would check if the user has manager/HR role
      // For now, we'll just get all pending leaves
      
      const leaves = await leaveService.getPendingLeaves();
      
      res.status(200).json({
        status: 'success',
        message: 'Pending leaves retrieved successfully',
        data: { leaves },
      });
    } catch (error: any) {
      console.error('Get pending leaves error:', error);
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
      
      res.status(200).json({
        status: 'success',
        message: `Leave request ${action.toLowerCase()} successfully`,
        data: { leave },
      });
    } catch (error: any) {
      console.error('Process leave error:', error);
      
      if (error.message === 'Leave not found') {
        res.status(404).json({ 
          status: 'error', 
          message: 'Leave not found' 
        });
        return;
      }
      
      if (error.message.includes('already been processed')) {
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
}