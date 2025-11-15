import { Request, Response, NextFunction } from 'express';
import { Clearance } from '../generated/prisma/client';
import logger from '../services/logger.service';

// Define clearance level hierarchy
const clearanceHierarchy = {
  'PUBLIC': 1,
  'INTERNAL': 2,
  'CONFIDENTIAL': 3
};

type ClearanceLevel = keyof typeof clearanceHierarchy;

// Middleware to check if user has required clearance level
export const requireClearance = (minLevel: ClearanceLevel) => {
  return (req: Request, res: Response, next: NextFunction): void => {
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
      
      // Get user's clearance level
      const userClearance = user.clearance as ClearanceLevel;
      
      // Check if user's clearance level meets the minimum requirement
      const userLevel = clearanceHierarchy[userClearance] || 0;
      const requiredLevel = clearanceHierarchy[minLevel] || 0;
      
      if (userLevel >= requiredLevel) {
        next();
        return;
      }
      
      res.status(403).json({ 
        status: 'error', 
        message: 'Insufficient clearance level' 
      });
    } catch (error) {
      console.error('MAC error:', error);
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  };
};