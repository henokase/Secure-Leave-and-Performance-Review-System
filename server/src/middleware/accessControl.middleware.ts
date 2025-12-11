import { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import logger from '../services/logger.service';

dotenv.config();

// Context type for access control decisions
interface AccessContext {
  user: {
    id: string;
    role: string;
    department?: string;
    clearance: string;
  };
  resource?: any;
  action: string;
  request: Request;
}

// ABAC policy function
const abacPolicy = (context: AccessContext): boolean => {
  const { user, action, resource, request } = context;
  
  // Get working hours config from environment variables
  const enforceWorkingHours = process.env.ENFORCE_APPROVAL_WORKING_HOURS === 'true';
  const workingHoursStart = parseInt(process.env.WORKING_HOURS_START || '9');
  const workingHoursEnd = parseInt(process.env.WORKING_HOURS_END || '17');
  const hour = new Date().getHours();
  
  // RuBAC: Optionally disallow approvals outside working hours
  if (enforceWorkingHours && action === 'approve' && (hour < workingHoursStart || hour >= workingHoursEnd)) {
    logger.warn('Approval blocked by working-hours policy', { hour, workingHoursStart, workingHoursEnd, userId: user.id, role: user.role });
    return false;
  }
  
  // ABAC: Manager can only approve same department
  if (action === 'approve' && user.role === 'MANAGER' && resource) {
    // For leave approvals
    if (resource.user && resource.user.department) {
      return resource.user.department === user.department;
    }
    // For review approvals
    if (resource.employee && resource.employee.department) {
      return resource.employee.department === user.department;
    }
  }
  
  // DAC: Owner can edit their own pending requests
  if ((action === 'edit' || action === 'delete') && resource && resource.userId) {
    return resource.userId === user.id;
  }
  
  // DAC: Reviewee can view their own reviews
  if (action === 'view' && resource && resource.employeeId) {
    return resource.employeeId === user.id;
  }
  
  // Reviewer can edit their own reviews
  if (action === 'edit' && resource && resource.reviewerId) {
    return resource.reviewerId === user.id;
  }
  
  return true;
};

// Access control middleware
export const checkAccess = (action: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Get user from request (attached by auth middleware)
      const user = (req as any).user;
      
      if (!user) {
        res.status(401).json({ 
          status: 'error', 
          message: 'Authentication required' 
        });
        return;
      }
      
      // Get resource from request (attached by resource middleware)
      const resource = (req as any).resource || null;
      
      // Create access context
      const context: AccessContext = {
        user: {
          // auth.middleware attaches `userId`, so use that as our canonical id
          id: user.userId,
          role: user.role,
          department: user.department,
          clearance: user.clearance
        },
        resource,
        action,
        request: req
      };
      
      // Check access using ABAC policy
      if (abacPolicy(context)) {
        next();
        return;
      }
      
      res.status(403).json({ 
        status: 'error', 
        message: 'Access denied' 
      });
    } catch (error) {
      console.error('Access control error:', error);
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  };
};