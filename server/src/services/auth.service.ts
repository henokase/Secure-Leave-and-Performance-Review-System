import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserService } from './user.service';
import { User } from '../generated/prisma/client';

const userService = new UserService();

export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
  private readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
  private readonly REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'your-super-secret-refresh-token-key';
  private readonly REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

  async register(username: string, email: string, password: string): Promise<User> {
    // Hash the password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create the user
    const user = await userService.createUser({
      username,
      email,
      passwordHash,
      role: 'EMPLOYEE', // Default role
      clearance: 'PUBLIC', // Default clearance
    });

    return user;
  }

  async login(username: string, password: string): Promise<{ user: User; accessToken: string; refreshToken: string } | null> {
    // Find the user
    const user = await userService.findUserByUsername(username);
    if (!user) {
      return null;
    }

    // Check the password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return null;
    }

    // Check if account is locked
    if (user.isLocked) {
      throw new Error('Account is locked');
    }

    // Generate tokens
    const accessToken = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRES_IN } as jwt.SignOptions
    );

    const refreshToken = jwt.sign(
      { userId: user.id, username: user.username },
      this.REFRESH_TOKEN_SECRET,
      { expiresIn: this.REFRESH_TOKEN_EXPIRES_IN } as jwt.SignOptions
    );

    return { user, accessToken, refreshToken };
  }

  verifyAccessToken(token: string): any {
    try {
      return jwt.verify(token, this.JWT_SECRET);
    } catch (error) {
      return null;
    }
  }

  verifyRefreshToken(token: string): any {
    try {
      return jwt.verify(token, this.REFRESH_TOKEN_SECRET);
    } catch (error) {
      return null;
    }
  }

  async refreshAccessToken(refreshToken: string): Promise<string | null> {
    const decoded = this.verifyRefreshToken(refreshToken);
    if (!decoded) {
      return null;
    }

    const user = await userService.findUserById(decoded.userId);
    if (!user) {
      return null;
    }

    const newAccessToken = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRES_IN } as jwt.SignOptions
    );

    return newAccessToken;
  }
}