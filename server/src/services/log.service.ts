import fs from 'fs/promises';
import path from 'path';
import readline from 'readline';
import logger from './logger.service';

export class LogService {
  private logsDir: string;
  private encryptionKey: string;
  
  constructor() {
    this.logsDir = path.join(__dirname, '..', '..', 'logs');
    this.encryptionKey = process.env.LOG_ENCRYPTION_KEY || 'default-log-key';
  }
  
  // Get log entries with filtering
  async getLogs(
    page: number = 1, 
    limit: number = 50, 
    level?: string, 
    startDate?: string, 
    endDate?: string
  ): Promise<{ logs: any[]; total: number; pages: number }> {
    try {
      // For now, we'll read from the combined.log file
      // In a real implementation, we would read from encrypted log files
      const logFilePath = path.join(this.logsDir, 'combined.log');
      
      // Check if log file exists
      try {
        await fs.access(logFilePath);
      } catch {
        return { logs: [], total: 0, pages: 0 };
      }
      
      // Read log file line by line
      const fileStream = await fs.open(logFilePath, 'r');
      const rl = readline.createInterface({
        input: fileStream.createReadStream(),
        crlfDelay: Infinity
      });
      
      const logs: any[] = [];
      let totalLogs = 0;
      
      // Parse each line as JSON
      for await (const line of rl) {
        try {
          const logEntry = JSON.parse(line);
          
          // Apply filters
          if (level && logEntry.level !== level) continue;
          
          if (startDate && new Date(logEntry.timestamp) < new Date(startDate)) continue;
          
          if (endDate && new Date(logEntry.timestamp) > new Date(endDate)) continue;
          
          totalLogs++;
          logs.push(logEntry);
        } catch (parseError) {
          // Skip invalid JSON lines
          continue;
        }
      }
      
      await fileStream.close();
      
      // Apply pagination
      const startIndex = (page - 1) * limit;
      const paginatedLogs = logs.slice(startIndex, startIndex + limit);
      const totalPages = Math.ceil(totalLogs / limit);
      
      return {
        logs: paginatedLogs,
        total: totalLogs,
        pages: totalPages
      };
    } catch (error: any) {
      logger.error('Failed to retrieve logs', { 
        error: error.message, 
        stack: error.stack 
      });
      throw error;
    }
  }
  
  // Search logs with keywords
  async searchLogs(
    keywords: string, 
    page: number = 1, 
    limit: number = 50
  ): Promise<{ logs: any[]; total: number; pages: number }> {
    try {
      // For now, we'll read from the combined.log file
      const logFilePath = path.join(this.logsDir, 'combined.log');
      
      // Check if log file exists
      try {
        await fs.access(logFilePath);
      } catch {
        return { logs: [], total: 0, pages: 0 };
      }
      
      // Read log file line by line
      const fileStream = await fs.open(logFilePath, 'r');
      const rl = readline.createInterface({
        input: fileStream.createReadStream(),
        crlfDelay: Infinity
      });
      
      const logs: any[] = [];
      let totalLogs = 0;
      
      // Parse each line as JSON and search for keywords
      for await (const line of rl) {
        try {
          const logEntry = JSON.parse(line);
          
          // Search in message and other fields
          const logString = JSON.stringify(logEntry).toLowerCase();
          if (logString.includes(keywords.toLowerCase())) {
            totalLogs++;
            logs.push(logEntry);
          }
        } catch (parseError) {
          // Skip invalid JSON lines
          continue;
        }
      }
      
      await fileStream.close();
      
      // Apply pagination
      const startIndex = (page - 1) * limit;
      const paginatedLogs = logs.slice(startIndex, startIndex + limit);
      const totalPages = Math.ceil(totalLogs / limit);
      
      return {
        logs: paginatedLogs,
        total: totalLogs,
        pages: totalPages
      };
    } catch (error: any) {
      logger.error('Failed to search logs', { 
        error: error.message, 
        stack: error.stack 
      });
      throw error;
    }
  }
  
  // Download raw log file
  async downloadLogFile(fileName: string): Promise<string> {
    try {
      const logFilePath = path.join(this.logsDir, fileName);
      
      // Check if log file exists
      try {
        await fs.access(logFilePath);
      } catch {
        throw new Error('Log file not found');
      }
      
      // Read and return file content
      const content = await fs.readFile(logFilePath, 'utf-8');
      return content;
    } catch (error: any) {
      logger.error('Failed to download log file', { 
        error: error.message, 
        stack: error.stack,
        fileName
      });
      throw error;
    }
  }
}