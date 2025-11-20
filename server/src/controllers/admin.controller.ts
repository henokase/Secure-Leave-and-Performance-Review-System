  import { Request, Response } from 'express';
import bcrypt from 'bcrypt';

import { UserService } from '../services/user.service';
import { LeaveService } from '../services/leave.service';
import { ReviewService } from '../services/review.service';
import { LogService } from '../services/log.service';
import { BackupService } from '../services/backup.service';
import { MonitoringService } from '../services/monitoring.service';
import logger from '../services/logger.service';
import prisma from '../services/database.service';

const userService = new UserService();
const leaveService = new LeaveService();
const reviewService = new ReviewService();
const logService = new LogService();
const backupService = new BackupService();
const monitoringService = new MonitoringService();

export class AdminController {
  private sanitizeUserPayload(payload: any, { isCreate }: { isCreate: boolean }) {
    const sanitized: Record<string, any> = {};

    if (typeof payload.username === 'string' && payload.username.trim()) {
      sanitized.username = payload.username.trim();
    }

    if (typeof payload.email === 'string' && payload.email.trim()) {
      sanitized.email = payload.email.trim().toLowerCase();
    }

    if (typeof payload.role === 'string' && payload.role.trim()) {
      sanitized.role = payload.role.trim().toUpperCase();
    }

    if (Object.prototype.hasOwnProperty.call(payload, 'department')) {
      sanitized.department = typeof payload.department === 'string' && payload.department.trim()
        ? payload.department.trim()
        : null;
    }

    if (typeof payload.clearance === 'string' && payload.clearance.trim()) {
      sanitized.clearance = payload.clearance.trim().toUpperCase();
    } else if (isCreate && !sanitized.clearance) {
      sanitized.clearance = 'PUBLIC';
    }

    return sanitized;
  }

  private generateTemporaryPassword(length = 12) {
    const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      const index = Math.floor(Math.random() * charset.length);
      password += charset[index];
    }
    return password;
  }

  // Get all users with pagination and filtering
  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const { page = 1, limit = 10, search, role } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      // Build where clause for filtering
      const where: any = {};
      if (search) {
        where.OR = [
          { username: { contains: search as string, mode: 'insensitive' } },
          { email: { contains: search as string, mode: 'insensitive' } }
        ];
      }
      if (role) {
        where.role = role;
      }
      
      // Get users with pagination
      const users = await prisma.user.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' }
      });
      
      // Get total count for pagination
      const total = await prisma.user.count({ where });
      
      logger.info('Admin retrieved users list', { 
        adminId: (req as any).user.userId, 
        page, 
        limit, 
        total 
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Users retrieved successfully',
        data: {
          users,
          pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error: any) {
      logger.error('Admin get users error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Get specific user by ID
  async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      const user = await userService.findUserById(id);
      
      if (!user) {
        logger.warn('Admin requested non-existent user', { 
          adminId: (req as any).user.userId, 
          userId: id 
        });
        res.status(404).json({ 
          status: 'error', 
          message: 'User not found' 
        });
        return;
      }
      
      logger.info('Admin retrieved user details', { 
        adminId: (req as any).user.userId, 
        userId: id 
      });
      
      res.status(200).json({
        status: 'success',
        message: 'User retrieved successfully',
        data: { user }
      });
    } catch (error: any) {
      logger.error('Admin get user error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Create new user
  async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;
      const sanitizedData = this.sanitizeUserPayload(userData, { isCreate: true });
      
      // Basic validation
      if (!sanitizedData.username || !sanitizedData.email || !sanitizedData.role || !userData.password) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Username, email, role, and password are required' 
        });
        return;
      }
      
      // Check if user already exists
      const existingUser = await userService.findUserByUsername(sanitizedData.username);
      if (existingUser) {
        logger.warn('Admin attempted to create duplicate user', { 
          adminId: (req as any).user.userId, 
          username: sanitizedData.username 
        });
        res.status(400).json({ 
          status: 'error', 
          message: 'Username already exists' 
        });
        return;
      }

      const existingEmail = await userService.findUserByEmail(sanitizedData.email);
      if (existingEmail) {
        logger.warn('Admin attempted to create duplicate email', {
          adminId: (req as any).user.userId,
          email: sanitizedData.email,
        });
        res.status(400).json({
          status: 'error',
          message: 'Email already exists',
        });
        return;
      }
      
      const passwordHash = await bcrypt.hash(userData.password.trim(), 10);

      const user = await userService.createUser({
        ...sanitizedData,
        passwordHash,
        backupCodes: [],
      });
      
      logger.info('Admin created new user', { 
        adminId: (req as any).user.userId, 
        userId: user.id,
        username: user.username 
      });
      
      res.status(201).json({
        status: 'success',
        message: 'User created successfully',
        data: { user }
      });
    } catch (error: any) {
      logger.error('Admin create user error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Update user information
  async updateUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userData = req.body;
      const sanitizedData = this.sanitizeUserPayload(userData, { isCreate: false });
      
      // Check if user exists
      const existingUser = await userService.findUserById(id);
      if (!existingUser) {
        logger.warn('Admin attempted to update non-existent user', { 
          adminId: (req as any).user.userId, 
          userId: id 
        });
        res.status(404).json({ 
          status: 'error', 
          message: 'User not found' 
        });
        return;
      }

      // Check for username/email uniqueness if being updated
      if (sanitizedData.username && sanitizedData.username !== existingUser.username) {
        const existingUsername = await userService.findUserByUsername(sanitizedData.username);
        if (existingUsername) {
          res.status(400).json({
            status: 'error',
            message: 'Username already exists',
          });
          return;
        }
      }

      if (sanitizedData.email && sanitizedData.email !== existingUser.email) {
        const existingEmail = await userService.findUserByEmail(sanitizedData.email);
        if (existingEmail) {
          res.status(400).json({
            status: 'error',
            message: 'Email already exists',
          });
          return;
        }
      }

      if (Object.keys(sanitizedData).length === 0) {
        res.status(400).json({
          status: 'error',
          message: 'No valid fields provided for update',
        });
        return;
      }

      // Update user (no password required for updates now)
      const user = await userService.updateUser(id, sanitizedData);
      
      logger.info('Admin updated user', { 
        adminId: (req as any).user.userId, 
        userId: id 
      });
      
      res.status(200).json({
        status: 'success',
        message: 'User updated successfully',
        data: { user }
      });
    } catch (error: any) {
      logger.error('Admin update user error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  // Reset user password to default
  async resetUserPassword(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      // Check if user exists
      const existingUser = await userService.findUserById(id);
      if (!existingUser) {
        logger.warn('Admin attempted to reset password for non-existent user', { 
          adminId: (req as any).user.userId, 
          userId: id 
        });
        res.status(404).json({ 
          status: 'error', 
          message: 'User not found' 
        });
        return;
      }
      
      // Reset password to default
      const defaultPassword = '12345678';
      const passwordHash = await bcrypt.hash(defaultPassword, 10);
      
      // Update user with new password
      const user = await userService.updateUser(id, { passwordHash });
      
      logger.info('Admin reset user password', { 
        adminId: (req as any).user.userId, 
        userId: id,
        username: existingUser.username 
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Password reset successfully',
        data: { user }
      });
    } catch (error: any) {
      logger.error('Admin reset password error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Delete user
  async deleteUser(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      // Check if user exists
      const existingUser = await userService.findUserById(id);
      if (!existingUser) {
        logger.warn('Admin attempted to delete non-existent user', { 
          adminId: (req as any).user.userId, 
          userId: id 
        });
        res.status(404).json({ 
          status: 'error', 
          message: 'User not found' 
        });
        return;
      }
      
      // Delete user
      const user = await userService.deleteUser(id);
      
      logger.info('Admin deleted user', { 
        adminId: (req as any).user.userId, 
        userId: id 
      });
      
      res.status(200).json({
        status: 'success',
        message: 'User deleted successfully',
        data: { user }
      });
    } catch (error: any) {
      logger.error('Admin delete user error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Update user role
  async updateUserRole(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { role } = req.body;
      
      // Check if user exists
      const existingUser = await userService.findUserById(id);
      if (!existingUser) {
        logger.warn('Admin attempted to update role for non-existent user', { 
          adminId: (req as any).user.userId, 
          userId: id 
        });
        res.status(404).json({ 
          status: 'error', 
          message: 'User not found' 
        });
        return;
      }
      
      // Update user role
      const user = await userService.updateUser(id, { role });
      
      logger.info('Admin updated user role', { 
        adminId: (req as any).user.userId, 
        userId: id,
        oldRole: existingUser.role,
        newRole: role
      });
      
      res.status(200).json({
        status: 'success',
        message: 'User role updated successfully',
        data: { user }
      });
    } catch (error: any) {
      logger.error('Admin update user role error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Get log entries with filtering
  async getLogs(req: Request, res: Response): Promise<void> {
    try {
      const { page = 1, limit = 50, level, startDate, endDate } = req.query;
      
      const result = await logService.getLogs(
        Number(page),
        Number(limit),
        level as string,
        startDate as string,
        endDate as string
      );
      
      logger.info('Admin accessed logs', { 
        adminId: (req as any).user.userId,
        page,
        limit
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Logs retrieved successfully',
        data: result
      });
    } catch (error: any) {
      logger.error('Admin get logs error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Search logs with keywords
  async searchLogs(req: Request, res: Response): Promise<void> {
    try {
      const { keywords, page = 1, limit = 50 } = req.body;
      
      if (!keywords) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Keywords are required' 
        });
        return;
      }
      
      const result = await logService.searchLogs(
        keywords,
        Number(page),
        Number(limit)
      );
      
      logger.info('Admin searched logs', { 
        adminId: (req as any).user.userId,
        keywords,
        page,
        limit
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Logs searched successfully',
        data: result
      });
    } catch (error: any) {
      logger.error('Admin search logs error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Download raw log file
  async downloadLogFile(req: Request, res: Response): Promise<void> {
    try {
      const { fileName } = req.query;
      
      if (!fileName) {
        res.status(400).json({ 
          status: 'error', 
          message: 'File name is required' 
        });
        return;
      }
      
      const content = await logService.downloadLogFile(fileName as string);
      
      logger.info('Admin downloaded log file', { 
        adminId: (req as any).user.userId,
        fileName
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Log file downloaded successfully',
        data: { content }
      });
    } catch (error: any) {
      logger.error('Admin download log file error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Get all backups
  async getBackups(req: Request, res: Response): Promise<void> {
    try {
      const backups = await backupService.getAllBackups();
      const total = backups.length;
      
      logger.info('Admin accessed backups', { 
        adminId: (req as any).user.userId
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Backups retrieved successfully',
        data: {
          backups,
          total
        }
      });
    } catch (error: any) {
      logger.error('Admin get backups error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Trigger manual backup
  async triggerBackup(req: Request, res: Response): Promise<void> {
    try {
      const result = await backupService.createBackup();
      
      logger.info('Admin triggered backup', { 
        adminId: (req as any).user.userId,
        backupId: result.backupId
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Backup process initiated successfully',
        data: result
      });
    } catch (error: any) {
      logger.error('Admin trigger backup error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Restore from backup
  async restoreBackup(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      await backupService.restoreBackup(id);
      
      logger.info('Admin initiated restore from backup', { 
        adminId: (req as any).user.userId,
        backupId: id
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Restore process initiated successfully'
      });
    } catch (error: any) {
      logger.error('Admin restore backup error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Delete backup
  async deleteBackup(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      
      await backupService.deleteBackup(id);
      
      logger.info('Admin deleted backup', { 
        adminId: (req as any).user.userId,
        backupId: id
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Backup deleted successfully'
      });
    } catch (error: any) {
      logger.error('Admin delete backup error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // System health status
  async getSystemHealth(req: Request, res: Response): Promise<void> {
    try {
      const health = await monitoringService.getSystemHealth();
      
      logger.info('Admin checked system health', { 
        adminId: (req as any).user.userId
      });
      
      res.status(200).json({
        status: 'success',
        message: 'System health retrieved successfully',
        data: { health }
      });
    } catch (error: any) {
      logger.error('Admin get system health error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // Performance metrics
  async getPerformanceMetrics(req: Request, res: Response): Promise<void> {
    try {
      const metrics = await monitoringService.getPerformanceMetrics();
      
      logger.info('Admin checked performance metrics', { 
        adminId: (req as any).user.userId
      });
      
      res.status(200).json({
        status: 'success',
        message: 'Performance metrics retrieved successfully',
        data: { metrics }
      });
    } catch (error: any) {
      logger.error('Admin get performance metrics error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
  
  // System statistics
  async getSystemStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await monitoringService.getSystemStats();
      
      logger.info('Admin checked system stats', { 
        adminId: (req as any).user.userId
      });
      
      res.status(200).json({
        status: 'success',
        message: 'System stats retrieved successfully',
        data: { stats }
      });
    } catch (error: any) {
      logger.error('Admin get system stats error', { 
        error: error.message, 
        stack: error.stack,
        adminId: (req as any).user.userId 
      });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
}