import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';

const router = Router();
const authController = new AuthController();

router.post('/register', (req, res) => authController.register(req, res));
router.post('/login', (req, res) => authController.login(req, res));
router.post('/mfa/verify', (req, res) => authController.verifyMFA(req, res));
router.post('/refresh', (req, res) => authController.refresh(req, res));
router.post('/mfa/enable', (req, res) => authController.enableMFA(req, res));
router.post('/mfa/disable', (req, res) => authController.disableMFA(req, res));

export default router;