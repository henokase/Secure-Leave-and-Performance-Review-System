import dotenv from 'dotenv';
dotenv.config();

// Email configuration interface
export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  sender: {
    name: string;
    email: string;
  };
}

// Default email configuration
export const defaultEmailConfig: EmailConfig = {
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '465'),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER || 'doomdoo72@gmail.com',
    pass: process.env.EMAIL_PASS || 'fzfvlqeahoxocopt'
  },
  sender: {
    name: process.env.EMAIL_SENDER_NAME || 'Secure Leave System',
    email: process.env.EMAIL_SENDER_EMAIL || 'doomdoo72@gmail.com'
  }
};