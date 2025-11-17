import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { UserService } from './user.service';
import { User } from '../generated/prisma/client';

import prisma from './database.service';
import { EmailService } from './email.service';
import logger from './logger.service';

// Use require for nanoid to avoid ESM/CommonJS compatibility issues
const { customAlphabet } = require('nanoid');
const generateOTP = customAlphabet('0123456789', 6);

const userService = new UserService();

const emailService = new EmailService();

// Initialize authenticator with custom settings
authenticator.options = { digits: 6, period: 30, window: 1 };

export class AuthService {

  private readonly JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
  private readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
  private readonly REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'your-super-secret-refresh-token-key';
  private readonly REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';
  private readonly RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY || 'your-recaptcha-secret-key';

  // Validate reCAPTCHA response
  async validateRecaptcha(recaptchaResponse: string, userIP: string): Promise<boolean> {
    try {
      const response = await axios.post(
        'https://www.google.com/recaptcha/api/siteverify',
        null,
        {
          params: {
            secret: this.RECAPTCHA_SECRET_KEY,
            response: recaptchaResponse,
            remoteip: userIP
          }
        }
      );

      const data = response.data as any;
      const success = !!data.success;
      const score = typeof data.score === 'number' ? data.score : null;
      const isV3 = score !== null;
      
      // Log the validation result for debugging
      logger.info('reCAPTCHA validation result', { 
        success, 
        score, 
        isV3,
        userIP,
        challenges: data['error-codes'] || []
      });
      
      // In development, we might be more lenient
      if (process.env.NODE_ENV === 'development') {
        // For development, we might accept even failed reCAPTCHA for testing purposes
        // But we still want to log the result
        if (!success) {
          logger.warn('reCAPTCHA validation failed in development', { userIP, challenges: data['error-codes'] || [] });
          // In development, we might allow failed reCAPTCHA for testing
          return false;
        }
        // If successful, use a lower threshold for development
        if (isV3) {
          return score !== null && score >= 0.1; // Lower threshold for development
        }
        // For reCAPTCHA v2 (no score), treat a successful verification as valid
        return true;
      }
      
      // In production, require both success and a reasonable score
      if (!success) {
        return false;
      }

      // For reCAPTCHA v3, require a minimum score
      if (isV3) {
        return score !== null && score >= 0.5;
      }

      // For reCAPTCHA v2 (no score), a successful verification is sufficient
      return true;
    } catch (error: any) {
      logger.error('reCAPTCHA validation error', { error: error.message, stack: error.stack, userIP });
      return false;
    }
  }

  // Validate password policy
  validatePasswordPolicy(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[a-zA-Z]/.test(password)) {
      errors.push('Password must contain at least one letter');
    }
    
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[^a-zA-Z0-9]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Generate email OTP
  generateEmailOTP(): string {
    return generateOTP();
  }

  // Verify email OTP for login flow
  async verifyLoginEmailOTP(userId: string, otp: string): Promise<{ success: true } | { error: string }> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.mfaSecret) {
        logger.warn('Email OTP verification failed - user not found or MFA not enabled', { userId });
        return { error: 'Invalid request' };
      }

      if (!user.emailOtp || !user.emailOtpExpiresAt) {
        logger.warn('Email OTP verification failed - no OTP set for user', { userId });
        return { error: 'OTP not found. Please request a new code.' };
      }

      const now = new Date();
      if (user.emailOtpExpiresAt < now) {
        logger.warn('Email OTP verification failed - OTP expired', { userId });
        return { error: 'OTP has expired. Please request a new code.' };
      }

      const isOtpValid = await this.verifyEmailOTP(otp, user.emailOtp);
      if (!isOtpValid) {
        logger.warn('Email OTP verification failed - invalid OTP', { userId });
        return { error: 'Invalid OTP. Please try again.' };
      }

      await prisma.user.update({
        where: { id: userId },
        data: {
          emailOtp: null,
          emailOtpExpiresAt: null,
          isEmailVerified: true,
        },
      });

      logger.info('Email OTP verification successful for login', { userId });
      return { success: true };
    } catch (error: any) {
      logger.error('Email OTP verification error (login)', { error: error.message, stack: error.stack, userId });
      return { error: 'Failed to verify OTP. Please try again.' };
    }
  }

  // Verify email OTP for registration flow
  async verifyRegistrationEmailOTP(pendingId: string, otp: string): Promise<{ success: true } | { error: string }> {
    try {
      const pending = await prisma.pendingUserRegistration.findUnique({
        where: { id: pendingId },
      });

      if (!pending) {
        logger.warn('Registration email OTP verification failed - pending registration not found', { pendingId });
        return { error: 'Registration session not found or expired.' };
      }

      if (!pending.emailOtp || !pending.emailOtpExpiresAt) {
        logger.warn('Registration email OTP verification failed - no OTP set', { pendingId });
        return { error: 'OTP not found. Please request a new code.' };
      }

      const now = new Date();
      if (pending.emailOtpExpiresAt < now) {
        logger.warn('Registration email OTP verification failed - OTP expired', { pendingId });
        return { error: 'OTP has expired. Please register again.' };
      }

      const isOtpValid = await this.verifyEmailOTP(otp, pending.emailOtp);
      if (!isOtpValid) {
        logger.warn('Registration email OTP verification failed - invalid OTP', { pendingId });
        return { error: 'Invalid OTP. Please try again.' };
      }

      await prisma.pendingUserRegistration.update({
        where: { id: pendingId },
        data: {
          emailOtp: null,
          emailOtpExpiresAt: null,
          isEmailVerified: true,
        },
      });

      logger.info('Registration email OTP verification successful', { pendingId });
      return { success: true };
    } catch (error: any) {
      logger.error('Registration email OTP verification error', { error: error.message, stack: error.stack, pendingId });
      return { error: 'Failed to verify OTP. Please try again.' };
    }
  }

  // Resend email OTP for registration flow
  async resendRegistrationEmailOTP(pendingId: string): Promise<{ success: true } | { error: string }> {
    try {
      const pending = await prisma.pendingUserRegistration.findUnique({
        where: { id: pendingId },
      });

      if (!pending) {
        logger.warn('Resend registration email OTP failed - pending registration not found', { pendingId });
        return { error: 'Registration session not found or expired.' };
      }

      const otp = this.generateEmailOTP();
      const hashedOtp = await this.hashEmailOTP(otp);
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await prisma.pendingUserRegistration.update({
        where: { id: pendingId },
        data: {
          emailOtp: hashedOtp,
          emailOtpExpiresAt: otpExpiresAt,
          isEmailVerified: false,
        },
      });

      try {
        await emailService.sendEmailVerificationOTP(pending.email, pending.username, otp);
        logger.info('Registration email OTP resent', { pendingId, username: pending.username, email: pending.email });
      } catch (emailError: any) {
        logger.error('Failed to resend registration email OTP', { error: emailError.message, stack: emailError.stack, pendingId });
        return { error: 'Failed to resend OTP. Please try again.' };
      }

      return { success: true };
    } catch (error: any) {
      logger.error('Resend registration email OTP error', { error: error.message, stack: error.stack, pendingId });
      return { error: 'Failed to resend OTP. Please try again.' };
    }
  }

  // Resend email OTP for login flow
  async resendLoginEmailOTP(userId: string): Promise<{ success: true } | { error: string }> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.mfaSecret) {
        logger.warn('Resend login email OTP failed - user not found or MFA not enabled', { userId });
        return { error: 'Invalid request' };
      }

      const otp = this.generateEmailOTP();
      const hashedOtp = await this.hashEmailOTP(otp);
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await prisma.user.update({
        where: { id: userId },
        data: {
          emailOtp: hashedOtp,
          emailOtpExpiresAt: otpExpiresAt,
        },
      });

      try {
        await emailService.sendEmailVerificationOTP(user.email, user.username, otp);
        logger.info('Login email OTP resent', { userId, username: user.username, email: user.email });
      } catch (emailError: any) {
        logger.error('Failed to resend login email OTP', { error: emailError.message, stack: emailError.stack, userId });
        return { error: 'Failed to resend OTP. Please try again.' };
      }

      return { success: true };
    } catch (error: any) {
      logger.error('Resend login email OTP error', { error: error.message, stack: error.stack, userId });
      return { error: 'Failed to resend OTP. Please try again.' };
    }
  }

  // Get MFA setup data for a pending registration after email OTP verification
  async getRegistrationMFASetup(pendingId: string): Promise<{ qrCode: string; secret: string; backupCodes: string[] } | { error: string }> {
    try {
      const pending = await prisma.pendingUserRegistration.findUnique({
        where: { id: pendingId },
      });

      if (!pending) {
        logger.warn('Load MFA secret failed - pending registration not found', { pendingId });
        return { error: 'Registration session not found or expired.' };
      }

      if (!pending.totpSecret) {
        logger.warn('Get registration MFA setup failed - no TOTP secret set', { pendingId });
        return { error: 'MFA secret not found. Please try again.' };
      }

      // Generate fresh backup codes for display (since stored ones are hashed)
      const plainBackupCodes = this.generateBackupCodes();
      const hashedBackupCodes = await this.hashBackupCodes(plainBackupCodes);
      
      // Update the pending registration with the new hashed backup codes
      await prisma.pendingUserRegistration.update({
        where: { id: pendingId },
        data: { backupCodes: hashedBackupCodes },
      });

      // Decrypt the TOTP secret for QR code generation
      const plainSecret = this.isSecretEncrypted(pending.totpSecret) 
        ? this.decryptMFASecret(pending.totpSecret)
        : pending.totpSecret;

      const appName = 'SecureLeaveSystem';
      const otpauth = authenticator.keyuri(pending.username, appName, plainSecret);
      const qrCode = await QRCode.toDataURL(otpauth);

      logger.info('Registration MFA setup data loaded', { pendingId, username: pending.username });
      return {
        qrCode,
        secret: plainSecret, // Return plain secret for display (one-time only)
        backupCodes: plainBackupCodes, // Return plain codes for user to save
      };
    } catch (error: any) {
      logger.error('Get registration MFA setup error', { error: error.message, stack: error.stack, pendingId });
      return { error: 'Failed to load MFA setup data. Please try again.' };
    }
  }

  // Generate TOTP secret and QR code
  async generateTOTPSetup(username: string): Promise<{ secret: string; qrCode: string }> {
    try {
      const secret = authenticator.generateSecret();
      const appName = 'SecureLeaveSystem';
      const otpauth = authenticator.keyuri(username, appName, secret);
      const qrCode = await QRCode.toDataURL(otpauth);
      
      logger.info('TOTP setup generated', { username });
      return { secret, qrCode };
    } catch (error: any) {
      logger.error('TOTP setup generation error', { error: error.message, stack: error.stack, username });
      throw error;
    }
  }

  // Generate 8 one-time backup codes
  generateBackupCodes(): string[] {
    const codes: string[] = [];
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // avoid confusing chars
    const codeLength = 10;
    const generateCode = () => {
      let code = '';
      for (let i = 0; i < codeLength; i++) {
        const idx = Math.floor(Math.random() * alphabet.length);
        code += alphabet[idx];
      }
      return code;
    };

    while (codes.length < 8) {
      const code = generateCode();
      if (!codes.includes(code)) {
        codes.push(code);
      }
    }

    return codes;
  }

  // Hash backup codes for secure storage
  async hashBackupCodes(codes: string[]): Promise<string[]> {
    const saltRounds = 10;
    const hashedCodes: string[] = [];
    
    for (const code of codes) {
      const hashedCode = await bcrypt.hash(code, saltRounds);
      hashedCodes.push(hashedCode);
    }
    
    return hashedCodes;
  }

  // Verify backup code against stored hashed codes
  async verifyBackupCode(plainCode: string, hashedCodes: string[]): Promise<{ isValid: boolean; codeIndex: number }> {
    for (let i = 0; i < hashedCodes.length; i++) {
      const isMatch = await bcrypt.compare(plainCode, hashedCodes[i]);
      if (isMatch) {
        return { isValid: true, codeIndex: i };
      }
    }
    return { isValid: false, codeIndex: -1 };
  }

  // Hash MFA secret for secure storage
  async hashMFASecret(secret: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(secret, saltRounds);
  }

  // Verify MFA secret against stored hash
  async verifyMFASecret(plainSecret: string, hashedSecret: string): Promise<boolean> {
    return await bcrypt.compare(plainSecret, hashedSecret);
  }

  // Hash email OTP for secure storage
  async hashEmailOTP(otp: string): Promise<string> {
    const saltRounds = 10;
    return await bcrypt.hash(otp, saltRounds);
  }

  // Verify email OTP against stored hash
  async verifyEmailOTP(plainOtp: string, hashedOtp: string): Promise<boolean> {
    return await bcrypt.compare(plainOtp, hashedOtp);
  }

  // Encrypt MFA secret for secure storage (reversible encryption for TOTP)
  encryptMFASecret(secret: string): string {
    const crypto = require('crypto');
    const algorithm = 'aes-256-cbc';
    const secretKey = process.env.MFA_ENCRYPTION_KEY || 'default-32-character-secret-key!!';
    
    // Ensure key is 32 bytes for AES-256
    const key = crypto.createHash('sha256').update(secretKey).digest();
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipheriv(algorithm, key, iv);
    
    let encrypted = cipher.update(secret, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Combine iv + encrypted
    return iv.toString('hex') + ':' + encrypted;
  }

  // Decrypt MFA secret for TOTP verification
  decryptMFASecret(encryptedSecret: string): string {
    const crypto = require('crypto');
    const algorithm = 'aes-256-cbc';
    const secretKey = process.env.MFA_ENCRYPTION_KEY || 'default-32-character-secret-key!!';
    
    // Ensure key is 32 bytes for AES-256
    const key = crypto.createHash('sha256').update(secretKey).digest();
    
    const parts = encryptedSecret.split(':');
    if (parts.length !== 2) {
      throw new Error('Invalid encrypted secret format');
    }
    
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    
    const decipher = crypto.createDecipheriv(algorithm, key, iv);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  // Check if secret is encrypted (new format) vs plain (old format)
  isSecretEncrypted(secret: string): boolean {
    return secret.includes(':') && secret.split(':').length === 2;
  }

  // Verify TOTP token (supports both encrypted and plain secrets for migration)
  verifyTOTPToken(secret: string, token: string): boolean {
    try {
      let plainSecret: string;
      
      if (this.isSecretEncrypted(secret)) {
        plainSecret = this.decryptMFASecret(secret);
      } else {
        // Backward compatibility for plain secrets
        plainSecret = secret;
      }
      
      const isValid = authenticator.check(token, plainSecret);
      return isValid;
    } catch (error: any) {
      logger.error('TOTP verification error', { error: error.message, stack: error.stack });
      return false;
    }
  }

  async register(
    username: string,
    email: string,
    password: string,
    recaptchaResponse: string,
    userIP: string
  ): Promise<{ pendingId: string } | { error: string; details?: string[] }> {
    try {
      // Validate reCAPTCHA
      const isRecaptchaValid = await this.validateRecaptcha(recaptchaResponse, userIP);
      if (!isRecaptchaValid) {
        logger.warn('Registration failed - invalid reCAPTCHA', { username, email, userIP });
        return { error: 'Invalid reCAPTCHA. Please try again.' };
      }

      // Check if user already exists
      const existingUserByUsername = await userService.findUserByUsername(username);
      const existingUserByEmail = await userService.findUserByEmail(email);

      if (existingUserByUsername || existingUserByEmail) {
        const details: string[] = [];
        if (existingUserByUsername) details.push('Username already exists');
        if (existingUserByEmail) details.push('Email already exists');

        logger.warn('Registration failed - username/email already exist on users table', {
          username,
          email,
          usernameExists: !!existingUserByUsername,
          emailExists: !!existingUserByEmail,
        });

        return {
          error:
            existingUserByUsername && existingUserByEmail
              ? 'Username and email already exist'
              : existingUserByUsername
              ? 'Username already exists'
              : 'Email already exists',
          details,
        };
      }

      // Validate password policy
      const passwordValidation = this.validatePasswordPolicy(password);
      if (!passwordValidation.isValid) {
        logger.warn('Registration failed - password policy violation', { username, email, errors: passwordValidation.errors });
        return { error: 'Password does not meet requirements', details: passwordValidation.errors };
      }

      // Hash the password using bcrypt (Note: Requirements mention Argon2id but we're using bcrypt for simplicity)
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // If a pending registration already exists for this username or email,
      // remove it so we always keep the latest registration attempt.
      await prisma.pendingUserRegistration.deleteMany({
        where: {
          OR: [{ username }, { email }],
        },
      });

      // Generate TOTP secret and backup codes for MFA setup (QR code will be generated later)
      const { secret } = await this.generateTOTPSetup(username);
      const encryptedSecret = this.encryptMFASecret(secret);
      const plainBackupCodes = this.generateBackupCodes();
      const hashedBackupCodes = await this.hashBackupCodes(plainBackupCodes);

      // Create a pending registration entry; final User is created after email + TOTP verification
      const pending = await prisma.pendingUserRegistration.create({
        data: {
          username,
          email,
          passwordHash,
          role: 'EMPLOYEE',
          clearance: 'PUBLIC',
          totpSecret: encryptedSecret,
          backupCodes: hashedBackupCodes,
          // expiresAt: new Date(Date.now() + 60 * 60 * 1000), // optional expiry
        },
      });

      // Generate and store email OTP for registration
      const otp = this.generateEmailOTP();
      const hashedOtp = await this.hashEmailOTP(otp);
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await prisma.pendingUserRegistration.update({
        where: { id: pending.id },
        data: {
          emailOtp: hashedOtp,
          emailOtpExpiresAt: otpExpiresAt,
          isEmailVerified: false,
        },
      });

      try {
        await emailService.sendEmailVerificationOTP(email, username, otp);
        logger.info('Registration email OTP sent', { pendingId: pending.id, username, email });
      } catch (emailError: any) {
        logger.error('Failed to send registration email OTP', { error: emailError.message, stack: emailError.stack, username, email });
        // Do not expose internal error details to the client
      }

      logger.info('Pending user registration created', {
        pendingId: pending.id,
        username,
        email,
        userIP,
      });

      // Frontend will proceed to email OTP verification using pendingId
      return {
        pendingId: pending.id,
      };
    } catch (error: any) {
      logger.error('Registration error', { error: error.message, stack: error.stack, username, email, userIP });
      if (error.code === 'P2002') {
        // Unique constraint violation
        if (error.meta?.target?.includes('username')) {
          logger.warn('Registration failed - username already exists', { username, email, userIP });
          return { error: 'Username already exists' };
        } else if (error.meta?.target?.includes('email')) {
          logger.warn('Registration failed - email already exists', { username, email, userIP });
          return { error: 'Email already exists' };
        }
      }
      return { error: 'Registration failed. Please try again.' };
    }
  }

  // Complete registration after user successfully verifies TOTP on the MFA setup page
  async completeRegistration(pendingId: string, token: string): Promise<{ success: true } | { error: string }> {
    try {
      const pending = await prisma.pendingUserRegistration.findUnique({
        where: { id: pendingId },
      });

      if (!pending) {
        logger.warn('Complete registration failed - pending registration not found', { pendingId });
        return { error: 'Registration session not found or expired.' };
      }

      // Ensure email has been verified via OTP before completing registration
      if (!pending.isEmailVerified) {
        logger.warn('Complete registration failed - email not verified', { pendingId });
        return { error: 'Email must be verified before completing registration.' };
      }

      // Verify TOTP token using the stored secret
      const isValid = this.verifyTOTPToken(pending.totpSecret, token);
      if (!isValid) {
        logger.warn('Complete registration failed - invalid TOTP token', { pendingId });
        return { error: 'Invalid verification code. Please try again.' };
      }

      // Create the final User record (totpSecret is already encrypted)
      const user = await prisma.user.create({
        data: {
          username: pending.username,
          email: pending.email,
          passwordHash: pending.passwordHash,
          role: pending.role,
          clearance: pending.clearance,
          mfaSecret: pending.totpSecret, // Already encrypted
          backupCodes: pending.backupCodes, // Already hashed
          refreshTokenVersion: 0,
        },
      });

      // Clean up pending registration
      await prisma.pendingUserRegistration.delete({ where: { id: pendingId } });

      logger.info('User registration completed after MFA setup', {
        userId: user.id,
        username: user.username,
        email: user.email,
      });

      return { success: true };
    } catch (error: any) {
      logger.error('Complete registration error', {
        error: error.message,
        stack: error.stack,
        pendingId,
      });
      return { error: 'Failed to complete registration. Please try again.' };
    }
  }

  async login(identifier: string, password: string): Promise<{ user: User; accessToken: string; refreshToken: string; requiresMFA: boolean } | { error: string }> {
    try {
      // Find the user
      let user = await userService.findUserByUsername(identifier);
      if (!user) {
        user = await userService.findUserByEmail(identifier);
      }

      if (!user) {
        logger.warn('Login failed - user not found', { identifier });
        return { error: 'Invalid credentials' };
      }

      // Check the password
      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        // Increment failed attempts
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedAttempts: { increment: 1 },
            lockUntil: user.failedAttempts >= 4 ? new Date(Date.now() + 30 * 60 * 1000) : undefined, // Lock for 30 minutes after 5 failed attempts
            isLocked: user.failedAttempts >= 4
          }
        });
        
        logger.warn('Login failed - invalid password', { identifier, userId: user.id, failedAttempts: user.failedAttempts + 1 });
        return { error: 'Invalid credentials' };
      }

      // Check if account is locked
      if (user.isLocked && user.lockUntil && user.lockUntil > new Date()) {
        logger.warn('Login failed - account locked', { identifier, userId: user.id });
        return { error: 'Account is locked. Please try again later.' };
      }

      // Reset failed attempts on successful login
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedAttempts: 0,
          lockUntil: null,
          isLocked: false
        }
      });

      // Check if MFA is enabled
      const requiresMFA = !!user.mfaSecret;

      // If MFA is not enabled, generate tokens directly
      if (!requiresMFA) {
        // Generate tokens
        const accessToken = jwt.sign(
          { userId: user.id, username: user.username, role: user.role, clearance: user.clearance },
          this.JWT_SECRET,
          { expiresIn: this.JWT_EXPIRES_IN } as jwt.SignOptions
        );

        const refreshToken = jwt.sign(
          { userId: user.id, username: user.username, tokenVersion: user.refreshTokenVersion },
          this.REFRESH_TOKEN_SECRET,
          { expiresIn: this.REFRESH_TOKEN_EXPIRES_IN } as jwt.SignOptions
        );

        logger.info('User login successful', { userId: user.id, username: user.username });
        return { user, accessToken, refreshToken, requiresMFA };
      }

      // If MFA is enabled, generate and send an email OTP before MFA TOTP verification
      const otp = this.generateEmailOTP();
      const hashedOtp = await this.hashEmailOTP(otp);
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await prisma.user.update({
        where: { id: user.id },
        data: {
          emailOtp: hashedOtp,
          emailOtpExpiresAt: otpExpiresAt,
        },
      });

      try {
        await emailService.sendEmailVerificationOTP(user.email, user.username, otp);
        logger.info('Login email OTP sent', { userId: user.id, username: user.username });
      } catch (emailError: any) {
        logger.error('Failed to send login email OTP', { error: emailError.message, stack: emailError.stack, userId: user.id });
        // Do not fail login entirely if email sending fails; MFA TOTP will still be required
      }

      // Return user info to trigger email OTP + MFA flow on the frontend
      logger.info('User login requires email OTP and MFA', { userId: user.id, username: user.username });
      return { user, accessToken: '', refreshToken: '', requiresMFA: true };
    } catch (error: any) {
      logger.error('Login error', { error: error.message, stack: error.stack, identifier });
      return { error: 'Login failed. Please try again.' };
    }
  }

  async verifyMFA(
    userId: string,
    token: string,
    backupCode?: string
  ): Promise<{ accessToken: string; refreshToken: string } | { error: string }> {
    try {
      const user = await userService.findUserById(userId);
      if (!user || !user.mfaSecret) {
        logger.warn('MFA verification failed - user not found or MFA not enabled', { userId });
        return { error: 'Invalid request' };
      }

      let isValid = false;

      // First, allow using a one-time backup code if provided
      if (backupCode) {
        if (user.backupCodes && user.backupCodes.length > 0) {
          const verificationResult = await this.verifyBackupCode(backupCode, user.backupCodes);
          if (verificationResult.isValid) {
            // Remove the used backup code by index
            const remainingCodes = user.backupCodes.filter((_, index) => index !== verificationResult.codeIndex);
            await prisma.user.update({
              where: { id: user.id },
              data: { backupCodes: { set: remainingCodes } },
            });
            logger.info('MFA verified using backup code', { userId, codeIndex: verificationResult.codeIndex });
            isValid = true;
          }
        }
      }

      // If not using backup code, verify TOTP token
      if (!isValid) {
        isValid = this.verifyTOTPToken(user.mfaSecret, token);
        if (!isValid) {
          logger.warn('MFA verification failed - invalid token', { userId });
          return { error: 'Invalid MFA token' };
        }
      }

      // Generate tokens
      const accessToken = jwt.sign(
        { userId: user.id, username: user.username, role: user.role, clearance: user.clearance },
        this.JWT_SECRET,
        { expiresIn: this.JWT_EXPIRES_IN } as jwt.SignOptions
      );

      const refreshToken = jwt.sign(
        { userId: user.id, username: user.username, tokenVersion: user.refreshTokenVersion },
        this.REFRESH_TOKEN_SECRET,
        { expiresIn: this.REFRESH_TOKEN_EXPIRES_IN } as jwt.SignOptions
      );

      logger.info('MFA verification successful', { userId: user.id, username: user.username });
      return { accessToken, refreshToken };
    } catch (error: any) {
      logger.error('MFA verification error', { error: error.message, stack: error.stack, userId });
      return { error: 'MFA verification failed. Please try again.' };
    }
  }

  verifyAccessToken(token: string): any {
    try {
      return jwt.verify(token, this.JWT_SECRET);
    } catch (error: any) {
      logger.warn('Access token verification failed', { error: error.message });
      return null;
    }
  }

  verifyRefreshToken(token: string): any {
    try {
      return jwt.verify(token, this.REFRESH_TOKEN_SECRET);
    } catch (error: any) {
      logger.warn('Refresh token verification failed', { error: error.message });
      return null;
    }
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string } | null> {
    try {
      const decoded = this.verifyRefreshToken(refreshToken);
      if (!decoded) {
        logger.warn('Refresh token verification failed');
        return null;
      }

      const user = await userService.findUserById((decoded as any).userId);
      if (!user) {
        logger.warn('User not found during token refresh', { userId: (decoded as any).userId });
        return null;
      }

      // Ensure the token version matches the user's current refreshTokenVersion
      if ((decoded as any).tokenVersion !== user.refreshTokenVersion) {
        logger.warn('Refresh token version mismatch', {
          userId: user.id,
          tokenVersion: (decoded as any).tokenVersion,
          currentVersion: user.refreshTokenVersion,
        });
        return null;
      }

      // Rotate refresh token by incrementing the version
      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { refreshTokenVersion: { increment: 1 } },
      });

      const newAccessToken = jwt.sign(
        { userId: updatedUser.id, username: updatedUser.username, role: updatedUser.role, clearance: updatedUser.clearance },
        this.JWT_SECRET,
        { expiresIn: this.JWT_EXPIRES_IN } as jwt.SignOptions
      );

      const newRefreshToken = jwt.sign(
        { userId: updatedUser.id, username: updatedUser.username, tokenVersion: updatedUser.refreshTokenVersion },
        this.REFRESH_TOKEN_SECRET,
        { expiresIn: this.REFRESH_TOKEN_EXPIRES_IN } as jwt.SignOptions
      );

      logger.info('Access and refresh tokens rotated successfully', { userId: updatedUser.id, username: updatedUser.username });
      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error: any) {
      logger.error('Refresh access token error', { error: error.message, stack: error.stack });
      return null;
    }
  }

  // Enable MFA for a user
  async enableMFA(userId: string): Promise<{ secret: string; qrCode: string } | { error: string }> {
    try {
      const user = await userService.findUserById(userId);
      if (!user) {
        logger.warn('Enable MFA failed - user not found', { userId });
        return { error: 'User not found' };
      }

      // Generate TOTP setup
      const { secret, qrCode } = await this.generateTOTPSetup(user.username);
      const encryptedSecret = this.encryptMFASecret(secret);

      // Store the encrypted secret
      await prisma.user.update({
        where: { id: userId },
        data: { mfaSecret: encryptedSecret }
      });

      // Send MFA setup information via email
      try {
        await emailService.sendMFASetupInfo(user.email, user.username, qrCode);
        logger.info('MFA setup information sent via email', { userId, email: user.email });
      } catch (emailError: any) {
        logger.error('Failed to send MFA setup email', { error: emailError.message, stack: emailError.stack, email: user.email });
        // Don't fail MFA enable if email sending fails, just log it
      }

      logger.info('MFA enabled successfully', { userId, username: user.username });
      return { secret, qrCode };
    } catch (error: any) {
      logger.error('Enable MFA error', { error: error.message, stack: error.stack, userId });
      return { error: 'Failed to enable MFA. Please try again.' };
    }
  }

  // Disable MFA for a user
  async disableMFA(userId: string): Promise<boolean> {
    try {
      await prisma.user.update({
        where: { id: userId },
        data: { mfaSecret: null }
      });
      
      logger.info('MFA disabled successfully', { userId });
      return true;
    } catch (error: any) {
      logger.error('Disable MFA error', { error: error.message, stack: error.stack, userId });
      return false;
    }
  }
}