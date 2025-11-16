import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import logger from '../services/logger.service';
import { getClientIp } from '../utils/getClientIp';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, email, password, recaptchaResponse } = req.body;
      const userIP = getClientIp(req);

      // Basic validation
      if (!username || !email || !password || !recaptchaResponse) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Username, email, password, and reCAPTCHA are required' 
        });
        return;
      }

      const result = await authService.register(username, email, password, recaptchaResponse, userIP);

      // Check if result is an error
      if ('error' in result) {
        res.status(400).json({ 
          status: 'error', 
          message: result.error,
          details: result.details || []
        });
        return;
      }

      // If successful, result contains pending registration ID
      const { pendingId } = result;

      res.status(201).json({
        status: 'success',
        message: 'Registration initialized. Please complete MFA setup to activate your account.',
        data: {
          pendingId,
        },
      });
    } catch (error: any) {
      logger.error('Registration error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  async verifyRegistrationEmailOTP(req: Request, res: Response): Promise<void> {
    try {
      const { pendingId, otp } = req.body;

      if (!pendingId || !otp) {
        res.status(400).json({
          status: 'error',
          message: 'Pending registration ID and OTP are required',
        });
        return;
      }

      const result = await authService.verifyRegistrationEmailOTP(pendingId, otp);

      if ('error' in result) {
        res.status(400).json({
          status: 'error',
          message: result.error,
        });
        return;
      }

      res.status(200).json({
        status: 'success',
        message: 'Email verified successfully. You can now complete MFA setup.',
        data: {
          pendingId,
        },
      });
    } catch (error: any) {
      logger.error('Registration email OTP verification error', { error: error.message, stack: error.stack });
      res.status(500).json({
        status: 'error',
        message: 'Internal server error',
      });
    }
  }

  async resendRegistrationEmailOTP(req: Request, res: Response): Promise<void> {
    try {
      const { pendingId } = req.body;

      if (!pendingId) {
        res.status(400).json({
          status: 'error',
          message: 'Pending registration ID is required',
        });
        return;
      }

      const result = await authService.resendRegistrationEmailOTP(pendingId);

      if ('error' in result) {
        logger.warn('Resend registration email OTP failed', { pendingId, error: result.error });
        res.status(400).json({
          status: 'error',
          message: result.error,
        });
        return;
      }

      logger.info('Registration email OTP resent successfully', { pendingId });
      res.status(200).json({
        status: 'success',
        message: 'Email OTP resent successfully',
      });
    } catch (error: any) {
      logger.error('Resend registration email OTP error', { error: error.message, stack: error.stack });
      res.status(500).json({
        status: 'error',
        message: 'Internal server error',
      });
    }
  }

  async getRegistrationMFASetup(req: Request, res: Response): Promise<void> {
    try {
      const { pendingId } = req.body;

      if (!pendingId) {
        res.status(400).json({
          status: 'error',
          message: 'Pending registration ID is required',
        });
        return;
      }

      const result = await authService.getRegistrationMFASetup(pendingId);

      if ('error' in result) {
        res.status(400).json({
          status: 'error',
          message: result.error,
        });
        return;
      }

      const { qrCode, secret, backupCodes } = result;

      res.status(200).json({
        status: 'success',
        message: 'MFA setup data loaded successfully',
        data: {
          pendingId,
          qrCode,
          secret,
          backupCodes,
        },
      });
    } catch (error: any) {
      logger.error('Get registration MFA setup error', { error: error.message, stack: error.stack });
      res.status(500).json({
        status: 'error',
        message: 'Internal server error',
      });
    }
  }

  async completeRegistration(req: Request, res: Response): Promise<void> {
    try {
      const { pendingId, token } = req.body;

      if (!pendingId || !token) {
        res.status(400).json({
          status: 'error',
          message: 'Pending registration ID and verification code are required',
        });
        return;
      }

      const result = await authService.completeRegistration(pendingId, token);

      if ('error' in result) {
        res.status(400).json({
          status: 'error',
          message: result.error,
        });
        return;
      }

      res.status(200).json({
        status: 'success',
        message: 'MFA setup complete. You can now log in.',
      });
    } catch (error: any) {
      logger.error('Complete registration error', { error: error.message, stack: error.stack });
      res.status(500).json({
        status: 'error',
        message: 'Internal server error',
      });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { username, password, recaptchaResponse } = req.body;
      const userIP = getClientIp(req);

      // Basic validation
      if (!username || !password || !recaptchaResponse) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Username, password, and reCAPTCHA are required' 
        });
        return;
      }

      // Validate reCAPTCHA
      const isRecaptchaValid = await authService.validateRecaptcha(recaptchaResponse, userIP);
      if (!isRecaptchaValid) {
        logger.warn('Login failed - invalid reCAPTCHA', { username, userIP });
        res.status(400).json({ 
          status: 'error', 
          message: 'Invalid reCAPTCHA. Please try again.' 
        });
        return;
      }

      const result = await authService.login(username, password);

      // Check if result is an error
      if ('error' in result) {
        logger.warn('Login failed', { username, error: result.error });
        res.status(401).json({ 
          status: 'error', 
          message: result.error
        });
        return;
      }

      // If successful, result contains user and tokens or MFA requirement
      const { user, accessToken, refreshToken, requiresMFA } = result;

      // If MFA is required, don't send tokens yet; frontend will handle email OTP + MFA
      if (requiresMFA) {
        res.status(200).json({
          status: 'success',
          message: 'MFA required',
          data: {
            userId: user.id,
            requiresMFA: true
          }
        });
        return;
      }

      // Set refresh token as HTTP-only cookie with proper CORS settings
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });

      logger.info('User login successful', { userId: user.id, username: user.username });
      res.status(200).json({
        status: 'success',
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            clearance: user.clearance,
          },
          accessToken,
        },
      });
    } catch (error: any) {
      logger.error('Login error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: error.message || 'Internal server error' 
      });
    }
  }

  async verifyLoginEmailOTP(req: Request, res: Response): Promise<void> {
    try {
      const { userId, otp } = req.body;

      if (!userId || !otp) {
        res.status(400).json({
          status: 'error',
          message: 'User ID and OTP are required',
        });
        return;
      }

      const result = await authService.verifyLoginEmailOTP(userId, otp);

      if ('error' in result) {
        logger.warn('Login email OTP verification failed', { userId, error: result.error });
        res.status(400).json({
          status: 'error',
          message: result.error,
        });
        return;
      }

      logger.info('Login email OTP verification successful', { userId });
      res.status(200).json({
        status: 'success',
        message: 'Email verified successfully. You can now complete MFA verification.',
      });
    } catch (error: any) {
      logger.error('Login email OTP verification error', { error: error.message, stack: error.stack });
      res.status(500).json({
        status: 'error',
        message: 'Internal server error',
      });
    }
  }

  async resendLoginEmailOTP(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.body;

      if (!userId) {
        res.status(400).json({
          status: 'error',
          message: 'User ID is required',
        });
        return;
      }

      const result = await authService.resendLoginEmailOTP(userId);

      if ('error' in result) {
        logger.warn('Resend login email OTP failed', { userId, error: result.error });
        res.status(400).json({
          status: 'error',
          message: result.error,
        });
        return;
      }

      logger.info('Login email OTP resent successfully', { userId });
      res.status(200).json({
        status: 'success',
        message: 'Email OTP resent successfully',
      });
    } catch (error: any) {
      logger.error('Resend login email OTP error', { error: error.message, stack: error.stack });
      res.status(500).json({
        status: 'error',
        message: 'Internal server error',
      });
    }
  }

  async verifyMFA(req: Request, res: Response): Promise<void> {
    try {
      const { userId, token, backupCode } = req.body;

      // Basic validation
      if (!userId || (!token && !backupCode)) {
        res.status(400).json({ 
          status: 'error', 
          message: 'User ID and either a token or backup code are required' 
        });
        return;
      }

      const result = await authService.verifyMFA(userId, token, backupCode);

      // Check if result is an error
      if ('error' in result) {
        logger.warn('MFA verification failed', { userId, error: result.error });
        res.status(401).json({ 
          status: 'error', 
          message: result.error
        });
        return;
      }

      // If successful, result contains tokens
      const { accessToken, refreshToken } = result;

      // Set refresh token as HTTP-only cookie with proper CORS settings
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });

      logger.info('MFA verification successful', { userId });
      res.status(200).json({
        status: 'success',
        message: 'MFA verification successful',
        data: {
          accessToken,
        },
      });
    } catch (error: any) {
      logger.error('MFA verification error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  async refresh(req: Request, res: Response): Promise<void> {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

      if (!refreshToken) {
        res.status(401).json({ 
          status: 'error', 
          message: 'Refresh token required' 
        });
        return;
      }

      const tokens = await authService.refreshAccessToken(refreshToken);

      if (!tokens) {
        logger.warn('Invalid refresh token attempt');
        res.status(401).json({ 
          status: 'error', 
          message: 'Invalid refresh token' 
        });
        return;
      }

      const { accessToken, refreshToken: newRefreshToken } = tokens;

      // Rotate refresh token cookie
      res.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: '/',
      });

      logger.info('Token refreshed successfully');
      res.status(200).json({
        status: 'success',
        message: 'Token refreshed successfully',
        data: {
          accessToken,
        },
      });
    } catch (error: any) {
      logger.error('Refresh token error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    try {
      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/',
      });

      logger.info('User logged out and refresh token cookie cleared');
      res.status(200).json({
        status: 'success',
        message: 'Logged out successfully',
      });
    } catch (error: any) {
      logger.error('Logout error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  async enableMFA(req: Request, res: Response): Promise<void> {
    try {
      // In a real implementation, we would get the user ID from the authenticated user
      // For now, we'll get it from the request body for demonstration
      const { userId } = req.body;

      if (!userId) {
        res.status(400).json({ 
          status: 'error', 
          message: 'User ID is required' 
        });
        return;
      }

      const result = await authService.enableMFA(userId);

      // Check if result is an error
      if ('error' in result) {
        logger.warn('Enable MFA failed', { userId, error: result.error });
        res.status(400).json({ 
          status: 'error', 
          message: result.error
        });
        return;
      }

      // If successful, result contains secret and QR code
      const { secret, qrCode } = result;

      logger.info('MFA enabled successfully', { userId });
      res.status(200).json({
        status: 'success',
        message: 'MFA enabled successfully',
        data: {
          secret,
          qrCode
        },
      });
    } catch (error: any) {
      logger.error('Enable MFA error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  async disableMFA(req: Request, res: Response): Promise<void> {
    try {
      // In a real implementation, we would get the user ID from the authenticated user
      // For now, we'll get it from the request body for demonstration
      const { userId } = req.body;

      if (!userId) {
        res.status(400).json({ 
          status: 'error', 
          message: 'User ID is required' 
        });
        return;
      }

      const result = await authService.disableMFA(userId);

      if (!result) {
        logger.warn('Disable MFA failed', { userId });
        res.status(400).json({ 
          status: 'error', 
          message: 'Failed to disable MFA' 
        });
        return;
      }

      logger.info('MFA disabled successfully', { userId });
      res.status(200).json({
        status: 'success',
        message: 'MFA disabled successfully',
      });
    } catch (error: any) {
      logger.error('Disable MFA error', { error: error.message, stack: error.stack });
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
}