import { body, validationResult, param, query, ValidationError } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import logger from '../services/logger.service';

// Validation middleware for leave requests
export const validateLeave = [
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid ISO date')
    .custom((value, { req }) => {
      const startDate = new Date(value);
      const endDate = new Date(req.body.endDate);
      if (startDate >= endDate) {
        throw new Error('Start date must be before end date');
      }
      return true;
    }),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid ISO date'),
  body('reason')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Reason must be between 1 and 500 characters'),
];

// Validation middleware for performance reviews
export const validateReview = [
  body('employeeId')
    .notEmpty()
    .withMessage('Employee ID is required'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('comments')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comments must be between 1 and 1000 characters'),
];

// Validation middleware for user registration
export const validateRegistration = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Email must be valid'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  body('recaptchaResponse')
    .notEmpty()
    .withMessage('reCAPTCHA response is required'),
];

// Validation middleware for login
export const validateLogin = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

// Validation middleware for ID parameters
export const validateIdParam = [
  param('id')
    .notEmpty()
    .withMessage('ID parameter is required')
    .isLength({ min: 1 })
    .withMessage('ID must not be empty'),
];

// Generic validation result handler
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn('Validation failed', { 
      url: req.url, 
      method: req.method, 
      errors: errors.array().map(err => {
        // Check if err has param property (it might be an AlternativeValidationError)
        if ('param' in err) {
          return {
            field: (err as any).param,
            message: err.msg
          };
        } else {
          return {
            field: 'unknown',
            message: err.msg
          };
        }
      }),
      ip: req.ip
    });
    
    res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array().map(err => {
        // Check if err has param property (it might be an AlternativeValidationError)
        if ('param' in err) {
          return {
            field: (err as any).param,
            message: err.msg
          };
        } else {
          return {
            field: 'unknown',
            message: err.msg
          };
        }
      })
    });
    return;
  }
  
  logger.debug('Validation passed', { url: req.url, method: req.method, ip: req.ip });
  next();
};