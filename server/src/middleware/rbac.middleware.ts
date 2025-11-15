import { Request, Response, NextFunction } from 'express';
import { Role } from '../generated/prisma/client';
import logger from '../services/logger.service';

// Define role hierarchy
const roleHierarchy = {
  'EMPLOYEE': 1,
  'MANAGER': 2,
  'HR': 3,
  'ADMIN': 4
} as const;

type RoleType = keyof typeof roleHierarchy;

// RBAC middleware to check if user has required role
export const requireRole = (...roles: RoleType[]) => {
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
      
      // Check if user's role is in the allowed roles
      if (roles.includes(user.role)) {
        logger.info('User has required role for RBAC check', { userId: user.userId, userRole: user.role, requiredRoles: roles });
        next();
        return;
      }
      
      // Check role hierarchy - higher roles can access lower role resources
      const userRoleLevel = roleHierarchy[user.role as RoleType] || 0;
      const requiredRoleLevels = roles.map(role => roleHierarchy[role] || 0);
      
      // If user has a higher role level than any required role, allow access
      if (requiredRoleLevels.some(level => userRoleLevel >= level)) {
        logger.info('User has higher role level for RBAC check', { userId: user.userId, userRole: user.role, userRoleLevel, requiredRoles: roles });
        next();
        return;
      }
      
      // User doesn't have required role
      logger.warn('Insufficient permissions for RBAC check', { userId: user.userId, userRole: user.role, requiredRoles: roles, ip: req.ip });
      res.status(403).json({ 
        status: 'error', 
        message: 'Insufficient permissions' 
      });
    } catch (error: any) {
      logger.error('RBAC error', { error: error.message, stack: error.stack, ip: req.ip });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  };
};
