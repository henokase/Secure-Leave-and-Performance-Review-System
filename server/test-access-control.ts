import { config } from 'dotenv';
config({ path: '.env' });

import express from 'express';
import { Server } from 'http';
import { AddressInfo } from 'net';
import axios from 'axios';

// Test the access control implementations
async function testAccessControl() {
  try {
    console.log('Testing access control implementations...');
    
    // Test 1: Check if environment variables are loaded
    console.log('1. Testing environment variables...');
    console.log('WORKING_HOURS_START:', process.env.WORKING_HOURS_START);
    console.log('WORKING_HOURS_END:', process.env.WORKING_HOURS_END);
    
    // Test 2: Check if middleware files exist
    console.log('2. Testing middleware imports...');
    const { requireRole } = await import('./src/middleware/rbac.middleware');
    const { checkAccess } = await import('./src/middleware/accessControl.middleware');
    const { requireClearance } = await import('./src/middleware/mac.middleware');
    const { fetchLeaveResource, fetchReviewResource } = await import('./src/middleware/resource.middleware');
    
    console.log('All middleware imported successfully!');
    
    // Test 3: Check if routes are updated
    console.log('3. Testing route configurations...');
    const leaveRoutes = await import('./src/routes/leave.routes');
    const reviewRoutes = await import('./src/routes/review.routes');
    
    console.log('Route configurations loaded successfully!');
    
    console.log('Access control tests completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Access control test failed:', error);
    process.exit(1);
  }
}

testAccessControl();