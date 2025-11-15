import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes';
import leaveRoutes from './routes/leave.routes';
import reviewRoutes from './routes/review.routes';
import adminRoutes from './routes/admin.routes';
import { authRateLimiter } from './middleware/rateLimiter';
import csrfProtection from './middleware/csrf.middleware';
import { csrfMiddleware } from './middleware/csrf.middleware';
import logger from './services/logger.service';
import { getClientIp } from './utils/getClientIp';

// Load environment variables
dotenv.config();

// Create Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Enable trust proxy to correctly get client IP when behind a proxy
app.set('trust proxy', true);

// CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://yourdomain.com' // Replace with your production domain
    : 'http://localhost:5173', // Frontend development server
  credentials: true, // Allow credentials (cookies, authorization headers, etc.)
  optionsSuccessStatus: 200
};

// Middleware
app.use(helmet()); // Security headers
app.use(cors(corsOptions)); // Cross-origin resource sharing with specific configuration
app.use(cookieParser()); // Cookie parsing
app.use(express.json()); // Parse JSON bodies

// Apply CSRF protection selectively
// We exclude API routes from CSRF protection as they should use token-based auth
// Only apply CSRF to non-API routes (e.g., web pages)
app.use((req, res, next) => {
  // Exclude API routes from CSRF protection
  if (req.path.startsWith('/api/')) {
    next();
  } else {
    csrfProtection(req, res, next);
  }
});

// Apply CSRF middleware to add token to response locals for non-API routes
app.use((req, res, next) => {
  // Only apply CSRF middleware to non-API routes
  if (req.path.startsWith('/api/')) {
    next();
  } else {
    csrfMiddleware(req, res, next);
  }
});

// Apply rate limiting to authentication routes
// app.use('/api/auth/', authRateLimiter);

// Basic health check endpoint
app.get('/health', (req, res) => {
  const clientIp = getClientIp(req);
  logger.info('Health check endpoint accessed', { 
    ip: clientIp,
    timestamp: new Date().toISOString()
  });
  
  res.status(200).json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/review', reviewRoutes);
app.use('/api/admin', adminRoutes);

// Error handling middleware
app.use((err: any, req: any, res: any, next: any) => {
  const clientIp = getClientIp(req);
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: clientIp,
    timestamp: new Date().toISOString()
  });
  
  // CSRF token errors
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({ 
      status: 'error', 
      message: 'Invalid CSRF token' 
    });
  }
  
  logger.error('Unhandled error details', { error: err });
  res.status(500).json({ 
    status: 'error', 
    message: 'Something went wrong!' 
  });
});

// 404 handler
app.use((req, res) => {
  const clientIp = getClientIp(req);
  logger.warn('404 - Route not found', {
    url: req.url,
    method: req.method,
    ip: clientIp,
    timestamp: new Date().toISOString()
  });
  
  res.status(404).json({ 
    status: 'error', 
    message: 'Route not found' 
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`, {
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

export default app;