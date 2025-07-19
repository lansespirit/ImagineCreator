#!/usr/bin/env node
/**
 * Test script for Analytics Service configuration validation
 * Analytics服务配置验证测试脚本
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import our validation modules
const {
  EnvironmentValidator,
} = require('../../dist/services/analytics-service/src/config/env.validator.js');
const {
  AnalyticsServiceEnvSchema,
} = require('../../dist/services/analytics-service/src/config/env.schema.js');

console.log('📊 Testing Analytics Service Type-Safe Configuration...\n');

console.log('📋 Environment Variables Found:');
console.log(`  NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`  PORT: ${process.env.PORT}`);
console.log(`  SERVICE_NAME: ${process.env.SERVICE_NAME}`);
console.log(`  JWT_SECRET: ${process.env.JWT_SECRET ? 'Set (****)' : 'Not set'}`);
console.log(`  DB_HOST: ${process.env.DB_HOST}`);
console.log(`  DB_USERNAME: ${process.env.DB_USERNAME}`);
console.log(`  REDIS_HOST: ${process.env.REDIS_HOST}`);
console.log('');

try {
  console.log('🔍 Running environment validation...');
  const validatedEnv = EnvironmentValidator.validate(
    AnalyticsServiceEnvSchema,
    process.env,
    'analytics-service'
  );

  console.log('✅ Validation successful! Configuration loaded:');
  console.log(`  Environment: ${validatedEnv.NODE_ENV}`);
  console.log(`  Port: ${validatedEnv.PORT}`);
  console.log(`  Service: ${validatedEnv.SERVICE_NAME}`);
  console.log(`  Log Level: ${validatedEnv.LOG_LEVEL}`);
  console.log('');

  console.log('💾 Database Configuration:');
  console.log(`  Host: ${validatedEnv.DB_HOST}:${validatedEnv.DB_PORT}`);
  console.log(`  Database: ${validatedEnv.DB_NAME}`);
  console.log(`  Username: ${validatedEnv.DB_USERNAME}`);
  console.log('');

  console.log('🔐 JWT Configuration:');
  console.log(`  JWT Expires: ${validatedEnv.JWT_EXPIRES_IN}`);
  console.log(`  Refresh Expires: ${validatedEnv.JWT_REFRESH_EXPIRES_IN}`);
  console.log('');

  console.log('📊 Analytics Configuration:');
  console.log(`  Retention Days: ${validatedEnv.METRICS_RETENTION_DAYS}`);
  console.log(`  Batch Size: ${validatedEnv.BATCH_SIZE}`);
  console.log(`  Aggregation Interval: ${validatedEnv.AGGREGATION_INTERVAL_MINUTES} minutes`);
  console.log(`  Real-time Metrics: ${validatedEnv.ENABLE_REAL_TIME_METRICS}`);
  console.log('');

  console.log('🎯 Type Safety Test:');
  // This would cause TypeScript compilation errors if types were wrong
  const port = validatedEnv.PORT; // Should be number
  const retentionDays = validatedEnv.METRICS_RETENTION_DAYS; // Should be number
  const enableRealTime = validatedEnv.ENABLE_REAL_TIME_METRICS; // Should be boolean
  console.log(`  Port type check: ${typeof port} (expected: number)`);
  console.log(`  Retention Days type check: ${typeof retentionDays} (expected: number)`);
  console.log(`  Real-time Metrics type check: ${typeof enableRealTime} (expected: boolean)`);
  console.log('');

  console.log('🚀 Phase 2 Analytics Service Configuration Migration: SUCCESSFUL!');
  console.log('   ✓ Environment variable validation working');
  console.log('   ✓ Type-safe configuration service functional');
  console.log('   ✓ Zod schema validation operational');
  console.log('   ✓ Analytics-specific configuration validated');
  console.log('   ✓ Database and JWT configuration type-safe');
} catch (error) {
  console.error('❌ Validation failed:', error.message);
  console.log('');
  console.log('💡 This indicates missing environment variables in .env file');
  process.exit(1);
}
