import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';
import logger from '../services/logger.service';

const authService = new AuthService();
const userService = new UserService();

export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      logger.warn('Access token required', { ip: req.ip });
      res.status(401).json({ 
        status: 'error', 
        message: 'Access token required' 
      });
      return;
    }

    // Verify token
    const decoded = authService.verifyAccessToken(token);
    
    if (!decoded) {
      logger.warn('Invalid or expired token', { ip: req.ip });
      res.status(401).json({ 
        status: 'error', 
        message: 'Invalid or expired token' 
      });
      return;
    }

    // Get full user info including clearance
    const user = await userService.findUserById(decoded.userId);
    
    if (!user) {
      logger.warn('User not found during authentication', { userId: decoded.userId, ip: req.ip });
      res.status(401).json({ 
        status: 'error', 
        message: 'User not found' 
      });
      return;
    }

    // Attach complete user info to request
    (req as any).user = {
      userId: user.id,
      username: user.username,
      role: user.role,
      clearance: user.clearance,
      department: user.department
    };
    
    logger.info('User authenticated successfully', { userId: user.id, username: user.username, ip: req.ip });
    next();
  } catch (error: any) {
    logger.error('Authentication error', { error: error.message, stack: error.stack, ip: req.ip });
    res.status(500).json({ 
      status: 'error', 
      message: 'Internal server error' 
    });
  }
};