import csrf from 'csurf';
import { Request, Response, NextFunction } from 'express';
import logger from '../services/logger.service';

// Initialize CSRF protection middleware
const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  }
});

// Middleware to add CSRF token to response locals
export const csrfMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Add CSRF token to response locals for use in templates
  res.locals.csrfToken = (req as any).csrfToken ? (req as any).csrfToken() : null;
  logger.debug('CSRF token added to response locals', { ip: req.ip });
  next();
};

export default csrfProtection;