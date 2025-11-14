import nodemailer from 'nodemailer';
import { google } from 'googleapis';

// Gmail API setup (if using Gmail OAuth2)
const { OAuth2 } = google.auth;
const oauth2Client = new OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Create a transporter object
export const createTransporter = async () => {
  // If using Gmail OAuth2
  if (process.env.EMAIL_SERVICE === 'gmail' && process.env.GOOGLE_REFRESH_TOKEN) {
    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN
    });

    const accessToken = await oauth2Client.getAccessToken();

    return nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
        accessToken: accessToken.token
      }
    });
  }

  // Default SMTP transporter
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || 'your-smtp-user',
      pass: process.env.SMTP_PASS || 'your-smtp-password'
    }
  });
};

// Send email function
export const sendEmail = async (to: string, subject: string, html: string, text?: string) => {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Secure Leave System" <no-reply@secureleavesystem.com>',
      to,
      subject,
      text,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

// Send OTP email
export const sendOTPEmail = async (to: string, otp: string) => {
  const subject = 'Secure Leave System - Email Verification';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Email Verification</h2>
      <p>Hello,</p>
      <p>Thank you for registering with Secure Leave and Performance Review System.</p>
      <p>Your verification code is:</p>
      <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px;">
        ${otp}
      </div>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this verification, please ignore this email.</p>
      <hr>
      <p style="font-size: 12px; color: #999;">
        This is an automated message from Secure Leave and Performance Review System.
      </p>
    </div>
  `;

  return await sendEmail(to, subject, html);
};

// Send MFA setup email
export const sendMFASetupEmail = async (to: string, qrCode: string) => {
  const subject = 'Secure Leave System - Enable Two-Factor Authentication';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Enable Two-Factor Authentication</h2>
      <p>Hello,</p>
      <p>To enhance the security of your account, please scan the QR code below with your authenticator app (Google Authenticator, Authy, etc.):</p>
      <div style="text-align: center; margin: 20px 0;">
        <img src="${qrCode}" alt="QR Code for 2FA Setup" style="max-width: 200px;">
      </div>
      <p>If you can't scan the QR code, you can manually enter this secret key in your authenticator app:</p>
      <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-family: monospace;">
        SECRET_KEY_PLACEHOLDER
      </div>
      <p>After scanning the QR code, enter the 6-digit code from your authenticator app to complete the setup.</p>
      <hr>
      <p style="font-size: 12px; color: #999;">
        This is an automated message from Secure Leave and Performance Review System.
      </p>
    </div>
  `;

  return await sendEmail(to, subject, html);
};

// Send password reset email
export const sendPasswordResetEmail = async (to: string, resetToken: string) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  const subject = 'Secure Leave System - Password Reset';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Password Reset Request</h2>
      <p>Hello,</p>
      <p>You have requested to reset your password. Click the button below to reset your password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" 
           style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
          Reset Password
        </a>
      </div>
      <p>If you can't click the button, copy and paste this link in your browser:</p>
      <div style="background-color: #f5f5f5; padding: 15px; word-break: break-all;">
        ${resetUrl}
      </div>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request a password reset, please ignore this email.</p>
      <hr>
      <p style="font-size: 12px; color: #999;">
        This is an automated message from Secure Leave and Performance Review System.
      </p>
    </div>
  `;

  return await sendEmail(to, subject, html);
};