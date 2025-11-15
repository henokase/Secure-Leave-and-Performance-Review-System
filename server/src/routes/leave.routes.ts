import { Router } from 'express';
import { LeaveController } from '../controllers/leave.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const leaveController = new LeaveController();

// Apply authentication middleware to all routes
router.use(authenticate);

router.post('/', (req, res) => leaveController.createLeave(req, res));
router.get('/my', (req, res) => leaveController.getMyLeaves(req, res));
router.get('/:id', (req, res) => leaveController.getLeaveById(req, res));
router.patch('/:id', (req, res) => leaveController.updateLeave(req, res));
router.delete('/:id', (req, res) => leaveController.deleteLeave(req, res));
router.get('/pending/approval', (req, res) => leaveController.getPendingLeaves(req, res));
router.patch('/:id/process', (req, res) => leaveController.processLeave(req, res));

export default router;