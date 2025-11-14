import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { username, email, password } = req.body;

      // Basic validation
      if (!username || !email || !password) {
        res.status(400).json({ 
          status: 'error', 
          message: 'Username, email, and password are required' 
        });
        return;
      }

      // Check if user already exists
      // This would typically be done in the service layer
      // For now, we'll just call the service

      const user = await authService.register(username, email, password);

      res.status(201).json({
        status: 'success',
        message: 'User registered successfully',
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

      if (!result) {
        res.status(401).json({ 
          status: 'error', 
          message: 'Invalid credentials' 
        });
        return;
      }

      const { user, accessToken, refreshToken } = result;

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
}