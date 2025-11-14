import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, email, password, recaptchaResponse } = req.body;
      const userIP = req.ip || req.connection.remoteAddress || '';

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

      // If successful, result is a User
      const user = result;

      res.status(201).json({
        status: 'success',
        message: 'User registered successfully. Please check your email for verification.',
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            clearance: user.clearance,
          },
        },
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { username, password } = req.body;

      // Basic validation
      if (!username || !password) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Username and password are required' 
        });
        return;
      }

      const result = await authService.login(username, password);

      // Check if result is an error
      if ('error' in result) {
        res.status(401).json({ 
          status: 'error', 
          message: result.error
        });
        return;
      }

      // If successful, result contains user and tokens
      const { user, accessToken, refreshToken, requiresMFA } = result;

      // If MFA is required, don't send tokens yet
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

      // Set refresh token as HTTP-only cookie
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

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
      console.error('Login error:', error);
      res.status(500).json({ 
        status: 'error', 
        message: error.message || 'Internal server error' 
      });
    }
  }

  async verifyMFA(req: Request, res: Response): Promise<void> {
    try {
      const { userId, token } = req.body;

      // Basic validation
      if (!userId || !token) {
        res.status(400).json({ 
          status: 'error', 
          message: 'User ID and token are required' 
        });
        return;
      }

      const result = await authService.verifyMFA(userId, token);

      // Check if result is an error
      if ('error' in result) {
        res.status(401).json({ 
          status: 'error', 
          message: result.error
        });
        return;
      }

      // If successful, result contains tokens
      const { accessToken, refreshToken } = result;

      // Set refresh token as HTTP-only cookie
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.status(200).json({
        status: 'success',
        message: 'MFA verification successful',
        data: {
          accessToken,
        },
      });
    } catch (error: any) {
      console.error('MFA verification error:', error);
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

      const newAccessToken = await authService.refreshAccessToken(refreshToken);

      if (!newAccessToken) {
        res.status(401).json({ 
          status: 'error', 
          message: 'Invalid refresh token' 
        });
        return;
      }

      res.status(200).json({
        status: 'success',
        message: 'Token refreshed successfully',
        data: {
          accessToken: newAccessToken,
        },
      });
    } catch (error: any) {
      console.error('Refresh token error:', error);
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
        res.status(400).json({ 
          status: 'error', 
          message: result.error
        });
        return;
      }

      // If successful, result contains secret and QR code
      const { secret, qrCode } = result;

      res.status(200).json({
        status: 'success',
        message: 'MFA enabled successfully',
        data: {
          secret,
          qrCode
        },
      });
    } catch (error: any) {
      console.error('Enable MFA error:', error);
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
        res.status(400).json({ 
          status: 'error', 
          message: 'Failed to disable MFA' 
        });
        return;
      }

      res.status(200).json({
        status: 'success',
        message: 'MFA disabled successfully',
      });
    } catch (error: any) {
      console.error('Disable MFA error:', error);
      res.status(500).json({ 
        status: 'error', 
        message: 'Internal server error' 
      });
    }
  }
}