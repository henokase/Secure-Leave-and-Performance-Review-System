import nodemailer, { Transporter, SentMessageInfo } from 'nodemailer';
import { defaultEmailConfig, EmailConfig } from '../config/email.config';
import logger from './logger.service';

export class EmailService {
  private transporter: Transporter;
  private config: EmailConfig;

  constructor() {
    this.config = defaultEmailConfig;
    this.transporter = nodemailer.createTransport({
      host: this.config.host,
      port: this.config.port,
      secure: this.config.secure,
      auth: {
        user: this.config.auth.user,
        pass: this.config.auth.pass
      }
    });
  }

  // Verify the email configuration
  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      logger.info('Email server is ready to send messages');
      return true;
    } catch (error: any) {
      logger.error('Email server connection failed', { error: error.message, stack: error.stack });
      return false;
    }
  }

  // Send a basic email
  async sendEmail(
    to: string | string[],
    subject: string,
    text: string,
    html?: string
  ): Promise<SentMessageInfo> {
    try {
      const info = await this.transporter.sendMail({
        from: `"${this.config.sender.name}" <${this.config.sender.email}>`,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject,
        text,
        html
      });

      logger.info('Email sent successfully', { messageId: info.messageId, subject, to });
      return info;
    } catch (error: any) {
      logger.error('Error sending email', { error: error.message, stack: error.stack, subject, to });
      throw error;
    }
  }

  // Send email verification OTP
  async sendEmailVerificationOTP(
    to: string,
    username: string,
    otp: string
  ): Promise<SentMessageInfo> {
    const subject = 'Secure Leave System - Email Verification';
    const text = `Hello ${username},

Your verification code is: ${otp}

This code will expire in 10 minutes.

If you didn't request this code, please ignore this email.

Best regards,
Secure Leave System Team`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Secure Leave System</h2>
      <h3>Email Verification</h3>
      <p>Hello <strong>${username}</strong>,</p>
      <p>Your verification code is:</p>
      <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 24px; letter-spacing: 5px; font-weight: bold; color: #333;">
        ${otp}
      </div>
      <p><small>This code will expire in 10 minutes.</small></p>
      <p>If you didn't request this code, please ignore this email.</p>
      <hr style="margin: 20px 0;">
      <p style="font-size: 12px; color: #666;">
        Best regards,<br>
        Secure Leave System Team
      </p>
    </div>`;

    return this.sendEmail(to, subject, text, html);
  }

  // Send password reset email
  async sendPasswordResetEmail(
    to: string,
    username: string,
    resetToken: string
  ): Promise<SentMessageInfo> {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    
    const subject = 'Secure Leave System - Password Reset';
    const text = `Hello ${username},

You have requested to reset your password. Click the link below to reset your password:

${resetUrl}

This link will expire in 1 hour.

If you didn't request a password reset, please ignore this email.

Best regards,
Secure Leave System Team`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Secure Leave System</h2>
      <h3>Password Reset</h3>
      <p>Hello <strong>${username}</strong>,</p>
      <p>You have requested to reset your password. Click the button below to reset your password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" 
           style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Reset Password
        </a>
      </div>
      <p><small>This link will expire in 1 hour.</small></p>
      <p>If you didn't request a password reset, please ignore this email.</p>
      <hr style="margin: 20px 0;">
      <p style="font-size: 12px; color: #666;">
        Best regards,<br>
        Secure Leave System Team
      </p>
    </div>`;

    return this.sendEmail(to, subject, text, html);
  }

  // Send MFA setup information
  async sendMFASetupInfo(
    to: string,
    username: string,
    qrCodeDataUrl: string
  ): Promise<SentMessageInfo> {
    const subject = 'Secure Leave System - Multi-Factor Authentication Setup';
    const text = `Hello ${username},

You have enabled Multi-Factor Authentication (MFA) on your account.

To complete the setup, please scan the QR code with your authenticator app (Google Authenticator, Authy, etc.).

If you have any issues, please contact our support team.

Best regards,
Secure Leave System Team`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Secure Leave System</h2>
      <h3>Multi-Factor Authentication Setup</h3>
      <p>Hello <strong>${username}</strong>,</p>
      <p>You have enabled Multi-Factor Authentication (MFA) on your account.</p>
      <p>To complete the setup, please scan the QR code below with your authenticator app (Google Authenticator, Authy, etc.):</p>
      <div style="text-align: center; margin: 20px 0;">
        <img src="${qrCodeDataUrl}" alt="MFA QR Code" style="max-width: 200px;">
      </div>
      <p>If you have any issues, please contact our support team.</p>
      <hr style="margin: 20px 0;">
      <p style="font-size: 12px; color: #666;">
        Best regards,<br>
        Secure Leave System Team
      </p>
    </div>`;

    return this.sendEmail(to, subject, text, html);
  }

  // Send notification email
  async sendNotification(
    to: string,
    username: string,
    notificationType: string,
    message: string,
    details?: Record<string, any>
  ): Promise<SentMessageInfo> {
    const subject = `Secure Leave System - ${notificationType}`;
    const text = `Hello ${username},

${message}

${details ? JSON.stringify(details, null, 2) : ''}

Best regards,
Secure Leave System Team`;

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Secure Leave System</h2>
      <h3>${notificationType}</h3>
      <p>Hello <strong>${username}</strong>,</p>
      <p>${message}</p>
      ${details ? `
        <div style="background-color: #f8f9fa; padding: 15px; border-left: 4px solid #007bff; margin: 20px 0;">
          <h4>Details:</h4>
          <pre style="white-space: pre-wrap;">${JSON.stringify(details, null, 2)}</pre>
        </div>
      ` : ''}
      <hr style="margin: 20px 0;">
      <p style="font-size: 12px; color: #666;">
        Best regards,<br>
        Secure Leave System Team
      </p>
    </div>`;

    return this.sendEmail(to, subject, text, html);
  }
}