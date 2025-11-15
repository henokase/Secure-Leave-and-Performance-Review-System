import { Request, Response, NextFunction } from 'express';
import { LeaveService } from '../services/leave.service';
import { ReviewService } from '../services/review.service';
import logger from '../services/logger.service';

const leaveService = new LeaveService();
const reviewService = new ReviewService();

// Middleware to fetch leave resource by ID and attach to request
export const fetchLeaveResource = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!id) {
      logger.warn('Leave ID is required for resource fetching', { ip: req.ip });
      res.status(400).json({ 
        status: 'error', 
        message: 'Leave ID is required' 
      });
      return;
    }
    
    const leave = await leaveService.getLeaveById(id);
    
    if (!leave) {
      logger.warn('Leave not found during resource fetching', { leaveId: id, ip: req.ip });
      res.status(404).json({ 
        status: 'error', 
        message: 'Leave not found' 
      });
      return;
    }
    
    // Attach the leave resource to the request
    (req as any).resource = leave;
    
    logger.info('Leave resource fetched successfully', { leaveId: id, ip: req.ip });
    next();
  } catch (error: any) {
    logger.error('Error fetching leave resource', { error: error.message, stack: error.stack, ip: req.ip });
    res.status(500).json({ 
      status: 'error', 
      message: 'Internal server error' 
    });
  }
};

// Middleware to fetch review resource by ID and attach to request
export const fetchReviewResource = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!id) {
      logger.warn('Review ID is required for resource fetching', { ip: req.ip });
      res.status(400).json({ 
        status: 'error', 
        message: 'Review ID is required' 
      });
      return;
    }
    
    const review = await reviewService.getReviewById(id);
    
    if (!review) {
      logger.warn('Review not found during resource fetching', { reviewId: id, ip: req.ip });
      res.status(404).json({ 
        status: 'error', 
        message: 'Review not found' 
      });
      return;
    }
    
    // Attach the review resource to the request
    (req as any).resource = review;
    
    logger.info('Review resource fetched successfully', { reviewId: id, ip: req.ip });
    next();
  } catch (error: any) {
    logger.error('Error fetching review resource', { error: error.message, stack: error.stack, ip: req.ip });
    res.status(500).json({ 
      status: 'error', 
      message: 'Internal server error' 
    });
  }
};