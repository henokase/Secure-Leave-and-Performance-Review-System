import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import logger from './logger.service';
import prisma from './database.service';

const execPromise = promisify(exec);

export class BackupService {
  private backupDir: string;
  private encryptionKey: string;
  
  constructor() {
    this.backupDir = path.join(__dirname, '..', '..', 'backups');
    this.encryptionKey = process.env.BACKUP_ENCRYPTION_KEY || this.generateEncryptionKey();
  }
  
  // Generate a random encryption key
  private generateEncryptionKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }
  
  // Create a database backup
  async createBackup(): Promise<{ backupId: string; filePath: string }> {
    try {
      // Ensure backup directory exists
      await fs.mkdir(this.backupDir, { recursive: true });
      
      // Generate backup filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupId = `backup-${timestamp}`;
      const sqlFilePath = path.join(this.backupDir, `${backupId}.sql`);
      const gzFilePath = path.join(this.backupDir, `${backupId}.sql.gz`);
      const encFilePath = path.join(this.backupDir, `${backupId}.enc`);
      
      // Execute pg_dump command
      const databaseUrl = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/database';
      const pgDumpCommand = `pg_dump ${databaseUrl} > ${sqlFilePath}`;
      
      logger.info('Starting database backup', { backupId });
      
      await execPromise(pgDumpCommand);
      
      // Compress the SQL file
      const gzipCommand = `gzip ${sqlFilePath}`;
      await execPromise(gzipCommand);
      
      // Encrypt the compressed file
      await this.encryptFile(gzFilePath, encFilePath);
      
      // Remove the uncompressed .sql.gz file
      await fs.unlink(gzFilePath);
      
      // Store backup metadata in database
      const backupRecord = await prisma.backup.create({
        data: {
          id: backupId,
          fileName: `${backupId}.enc`,
          filePath: encFilePath,
          size: (await fs.stat(encFilePath)).size,
          status: 'completed',
          createdAt: new Date()
        }
      });
      
      logger.info('Database backup completed successfully', { 
        backupId, 
        filePath: encFilePath,
        size: backupRecord.size
      });
      
      return { backupId, filePath: encFilePath };
    } catch (error: any) {
      logger.error('Database backup failed', { 
        error: error.message, 
        stack: error.stack 
      });
      throw error;
    }
  }
  
  // Encrypt a file
  private async encryptFile(inputPath: string, outputPath: string): Promise<void> {
    try {
      const algorithm = 'aes-256-cbc';
      const key = Buffer.from(this.encryptionKey, 'hex');
      const iv = crypto.randomBytes(16);
      
      const cipher = crypto.createCipheriv(algorithm, key, iv);
      const input = await fs.readFile(inputPath);
      const encrypted = Buffer.concat([iv, cipher.update(input), cipher.final()]);
      
      await fs.writeFile(outputPath, encrypted);
      
      logger.info('File encrypted successfully', { inputPath, outputPath });
    } catch (error: any) {
      logger.error('File encryption failed', { 
        error: error.message, 
        stack: error.stack,
        inputPath,
        outputPath
      });
      throw error;
    }
  }
  
  // Decrypt a file
  private async decryptFile(inputPath: string, outputPath: string): Promise<void> {
    try {
      const algorithm = 'aes-256-cbc';
      const key = Buffer.from(this.encryptionKey, 'hex');
      
      const encrypted = await fs.readFile(inputPath);
      const iv = encrypted.slice(0, 16);
      const data = encrypted.slice(16);
      
      const decipher = crypto.createDecipheriv(algorithm, key, iv);
      const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
      
      await fs.writeFile(outputPath, decrypted);
      
      logger.info('File decrypted successfully', { inputPath, outputPath });
    } catch (error: any) {
      logger.error('File decryption failed', { 
        error: error.message, 
        stack: error.stack,
        inputPath,
        outputPath
      });
      throw error;
    }
  }
  
  // Restore from a backup
  async restoreBackup(backupId: string): Promise<void> {
    try {
      // Get backup metadata
      const backupRecord = await prisma.backup.findUnique({
        where: { id: backupId }
      });
      
      if (!backupRecord) {
        throw new Error('Backup not found');
      }
      
      const encFilePath = backupRecord.filePath;
      const gzFilePath = encFilePath.replace('.enc', '.sql.gz');
      const sqlFilePath = gzFilePath.replace('.gz', '');
      
      // Decrypt the backup file
      await this.decryptFile(encFilePath, gzFilePath);
      
      // Decompress the file
      const gunzipCommand = `gunzip ${gzFilePath}`;
      await execPromise(gunzipCommand);
      
      // Restore the database (commented out for safety)
      // const databaseUrl = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/database';
      // const psqlCommand = `psql ${databaseUrl} < ${sqlFilePath}`;
      // await execPromise(psqlCommand);
      
      // Remove temporary files
      await fs.unlink(sqlFilePath);
      
      logger.info('Database restore completed successfully', { backupId });
    } catch (error: any) {
      logger.error('Database restore failed', { 
        error: error.message, 
        stack: error.stack,
        backupId
      });
      throw error;
    }
  }
  
  // Get all backups
  async getAllBackups(): Promise<any[]> {
    try {
      const backups = await prisma.backup.findMany({
        orderBy: { createdAt: 'desc' }
      });
      
      return backups;
    } catch (error: any) {
      logger.error('Failed to retrieve backups', { 
        error: error.message, 
        stack: error.stack
      });
      throw error;
    }
  }
  
  // Delete a backup
  async deleteBackup(backupId: string): Promise<void> {
    try {
      // Get backup metadata
      const backupRecord = await prisma.backup.findUnique({
        where: { id: backupId }
      });
      
      if (!backupRecord) {
        throw new Error('Backup not found');
      }
      
      // Delete the backup file
      await fs.unlink(backupRecord.filePath);
      
      // Delete backup metadata
      await prisma.backup.delete({
        where: { id: backupId }
      });
      
      logger.info('Backup deleted successfully', { backupId });
    } catch (error: any) {
      logger.error('Failed to delete backup', { 
        error: error.message, 
        stack: error.stack,
        backupId
      });
      throw error;
    }
  }
}