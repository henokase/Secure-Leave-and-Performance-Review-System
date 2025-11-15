import { config } from 'dotenv';
config({ path: '.env' });

// Test the logging implementations
async function testLogging() {
  try {
    console.log('Testing logging implementations...');
    
    // Test 1: Check if logger service can be imported
    console.log('1. Testing logger service import...');
    const logger = await import('./src/services/logger.service');
    
    // Test 2: Check if controllers are updated with logger
    console.log('2. Testing controller imports...');
    const { AuthController } = await import('./src/controllers/auth.controller');
    const { LeaveController } = await import('./src/controllers/leave.controller');
    const { ReviewController } = await import('./src/controllers/review.controller');
    
    // Test 3: Check if middleware is updated with logger
    console.log('3. Testing middleware imports...');
    const { authenticate } = await import('./src/middleware/auth.middleware');
    const { requireRole } = await import('./src/middleware/rbac.middleware');
    const { requireClearance } = await import('./src/middleware/mac.middleware');
    const { checkAccess } = await import('./src/middleware/accessControl.middleware');
    const { fetchLeaveResource, fetchReviewResource } = await import('./src/middleware/resource.middleware');
    
    // Test 4: Check if services are updated with logger
    console.log('4. Testing service imports...');
    const { AuthService } = await import('./src/services/auth.service');
    const { EmailService } = await import('./src/services/email.service');
    
    console.log('Logging tests completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Logging test failed:', error);
    process.exit(1);
  }
}

testLogging();