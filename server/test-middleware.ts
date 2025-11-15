import { config } from 'dotenv';
config({ path: '.env' });

// Test the middleware implementations
async function testMiddleware() {
  try {
    console.log('Testing middleware implementations...');
    
    // Test 1: Check if middleware files exist and can be imported
    console.log('1. Testing middleware imports...');
    const { requireRole } = await import('./src/middleware/rbac.middleware');
    const { requireClearance } = await import('./src/middleware/mac.middleware');
    const { checkAccess } = await import('./src/middleware/accessControl.middleware');
    const { fetchLeaveResource, fetchReviewResource } = await import('./src/middleware/resource.middleware');
    const { authenticate } = await import('./src/middleware/auth.middleware');
    
    console.log('All middleware imported successfully!');
    
    // Test 2: Check if routes are updated
    console.log('2. Testing route configurations...');
    const leaveRoutes = await import('./src/routes/leave.routes');
    const reviewRoutes = await import('./src/routes/review.routes');
    const authRoutes = await import('./src/routes/auth.routes');
    
    console.log('Route configurations loaded successfully!');
    
    console.log('Middleware tests completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Middleware test failed:', error);
    process.exit(1);
  }
}

testMiddleware();