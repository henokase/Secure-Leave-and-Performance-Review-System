import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/rbac.middleware';

const router = Router();
const adminController = new AdminController();

// Apply authentication middleware to all routes
router.use(authenticate);

// Apply admin role requirement to all routes
router.use(requireRole('ADMIN'));

// User management routes
router.get('/users', (req, res) => adminController.getAllUsers(req, res));
router.get('/users/:id', (req, res) => adminController.getUserById(req, res));
router.post('/users', (req, res) => adminController.createUser(req, res));
router.put('/users/:id', (req, res) => adminController.updateUser(req, res));
router.delete('/users/:id', (req, res) => adminController.deleteUser(req, res));
router.patch('/users/:id/role', (req, res) => adminController.updateUserRole(req, res));
router.post('/users/:id/reset-password', (req, res) => adminController.resetUserPassword(req, res));

// Log management routes
router.get('/logs', (req, res) => adminController.getLogs(req, res));
router.post('/logs/search', (req, res) => adminController.searchLogs(req, res));
router.get('/logs/download', (req, res) => adminController.downloadLogFile(req, res));

// Backup management routes
router.get('/backups', (req, res) => adminController.getBackups(req, res));
router.post('/backups', (req, res) => adminController.triggerBackup(req, res));
router.delete('/backups/:id', (req, res) => adminController.deleteBackup(req, res));
router.post('/backups/:id/restore', (req, res) => adminController.restoreBackup(req, res));

// Monitoring routes
router.get('/monitoring/health', (req, res) => adminController.getSystemHealth(req, res));
router.get('/monitoring/performance', (req, res) => adminController.getPerformanceMetrics(req, res));
router.get('/monitoring/stats', (req, res) => adminController.getSystemStats(req, res));

export default router;