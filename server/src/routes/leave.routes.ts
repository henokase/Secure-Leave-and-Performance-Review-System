import { Router } from 'express';
import { LeaveController } from '../controllers/leave.controller';
import { authenticate } from '../middleware/auth.middleware';
import { fetchLeaveResource } from '../middleware/resource.middleware';
import { checkAccess } from '../middleware/accessControl.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { requireClearance } from '../middleware/mac.middleware';

const router = Router();
const leaveController = new LeaveController();

// Apply authentication middleware to all routes
router.use(authenticate);

// All users can create and view their own leaves (PUBLIC clearance)
router.post('/', requireClearance('PUBLIC'), (req, res) => leaveController.createLeave(req, res));
router.get('/my', requireClearance('PUBLIC'), (req, res) => leaveController.getMyLeaves(req, res));

// Access to specific leave requires appropriate clearance
router.get('/:id', requireClearance('PUBLIC'), fetchLeaveResource, checkAccess('view'), (req, res) => leaveController.getLeaveById(req, res));
router.patch('/:id', requireClearance('PUBLIC'), fetchLeaveResource, checkAccess('edit'), (req, res) => leaveController.updateLeave(req, res));
router.delete('/:id', requireClearance('PUBLIC'), fetchLeaveResource, checkAccess('delete'), (req, res) => leaveController.deleteLeave(req, res));

// Only Managers and HR can access pending leaves for approval (INTERNAL clearance)
router.get('/pending/approval', requireRole('MANAGER', 'HR'), requireClearance('INTERNAL'), (req, res) => leaveController.getPendingLeaves(req, res));

// Only Managers and HR can process leaves (INTERNAL clearance)
router.patch('/:id/process', requireRole('MANAGER', 'HR'), requireClearance('INTERNAL'), fetchLeaveResource, checkAccess('approve'), (req, res) => leaveController.processLeave(req, res));

export default router;