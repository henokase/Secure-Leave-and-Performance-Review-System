import os from 'os';
import logger from './logger.service';
import prisma from './database.service';

export class MonitoringService {
  
  // Get system health status
  async getSystemHealth(): Promise<any> {
    try {
      const health = {
        status: 'healthy',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        timestamp: new Date().toISOString()
      };
      
      return health;
    } catch (error: any) {
      logger.error('Failed to get system health', { 
        error: error.message, 
        stack: error.stack 
      });
      throw error;
    }
  }
  
  // Get performance metrics
  async getPerformanceMetrics(): Promise<any> {
    try {
      const metrics = {
        cpuUsage: this.getCpuUsage(),
        memoryUsage: this.getMemoryUsage(),
        responseTime: 0, // Would need to track this in middleware
        activeConnections: 0, // Would need to track this in the server
        timestamp: new Date().toISOString()
      };
      
      return metrics;
    } catch (error: any) {
      logger.error('Failed to get performance metrics', { 
        error: error.message, 
        stack: error.stack 
      });
      throw error;
    }
  }
  
  // Get CPU usage
  private getCpuUsage(): number {
    const cpus = os.cpus();
    let totalIdle = 0;
    let totalTick = 0;
    
    for (const cpu of cpus) {
      for (const type in cpu.times) {
        totalTick += cpu.times[type as keyof typeof cpu.times];
      }
      totalIdle += cpu.times.idle;
    }
    
    return 1 - (totalIdle / totalTick);
  }
  
  // Get memory usage
  private getMemoryUsage(): any {
    return {
      total: os.totalmem(),
      free: os.freemem(),
      used: os.totalmem() - os.freemem(),
      percentage: ((os.totalmem() - os.freemem()) / os.totalmem()) * 100
    };
  }
  
  // Get system statistics
  async getSystemStats(): Promise<any> {
    try {
      const stats = {
        totalUsers: await prisma.user.count(),
        totalLeaves: await prisma.leave.count(),
        totalReviews: await prisma.performanceReview.count(),
        pendingLeaves: await prisma.leave.count({ where: { status: 'PENDING' } }),
        timestamp: new Date().toISOString()
      };
      
      return stats;
    } catch (error: any) {
      logger.error('Failed to get system stats', { 
        error: error.message, 
        stack: error.stack 
      });
      throw error;
    }
  }
}