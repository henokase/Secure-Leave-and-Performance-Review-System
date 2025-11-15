import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireClearance } from '../middleware/mac.middleware';

const router = Router();
const authController = new AuthController();

router.post('/register', (req, res) => authController.register(req, res));
router.post('/login', (req, res) => authController.login(req, res));
router.post('/mfa/verify', (req, res) => authController.verifyMFA(req, res));
router.post('/mfa/setup/verify', (req, res) => authController.completeRegistration(req, res));
router.post('/refresh', (req, res) => authController.refresh(req, res));
router.post('/logout', (req, res) => authController.logout(req, res));

// MFA operations require authentication and INTERNAL clearance
router.post('/mfa/enable', authenticate, requireClearance('INTERNAL'), (req, res) => authController.enableMFA(req, res));
router.post('/mfa/disable', authenticate, requireClearance('INTERNAL'), (req, res) => authController.disableMFA(req, res));

export default router;