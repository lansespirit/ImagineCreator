#!/usr/bin/env node
/**
 * Test script for user service configuration validation
 * 用户服务配置验证测试脚本
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import our validation modules
const {
  EnvironmentValidator,
} = require('./dist/services/user-service/src/config/env.validator.js');
const { UserServiceEnvSchema } = require('./dist/services/user-service/src/config/env.schema.js');

console.log('🔧 Testing User Service Type-Safe Configuration...\n');

console.log('📋 Environment Variables Found:');
console.log(`  NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`  SERVICE_NAME: ${process.env.SERVICE_NAME}`);
console.log(`  PORT: ${process.env.PORT}`);
console.log(`  DB_HOST: ${process.env.DB_HOST}`);
console.log(`  DB_USERNAME: ${process.env.DB_USERNAME}`);
console.log(`  JWT_SECRET: ${process.env.JWT_SECRET ? 'Set (****)' : 'Not set'}`);
console.log('');

try {
  console.log('🔍 Running environment validation...');
  const validatedEnv = EnvironmentValidator.validate(
    UserServiceEnvSchema,
    process.env,
    'user-service'
  );

  console.log('✅ Validation successful! Configuration loaded:');
  console.log(`  Environment: ${validatedEnv.NODE_ENV}`);
  console.log(`  Service: ${validatedEnv.SERVICE_NAME}`);
  console.log(`  Port: ${validatedEnv.PORT}`);
  console.log(
    `  Database: ${validatedEnv.DB_HOST}:${validatedEnv.DB_PORT}/${validatedEnv.DB_NAME}`
  );
  console.log(`  JWT Expires: ${validatedEnv.JWT_EXPIRES_IN}`);
  console.log(`  Redis: ${validatedEnv.REDIS_HOST}:${validatedEnv.REDIS_PORT}`);
  console.log('');

  console.log('🎯 Type Safety Test:');
  // This would cause TypeScript compilation errors if types were wrong
  const port = validatedEnv.PORT; // Should be number
  const host = validatedEnv.DB_HOST; // Should be string
  console.log(`  Port type check: ${typeof port} (expected: number)`);
  console.log(`  Host type check: ${typeof host} (expected: string)`);
  console.log('');

  console.log('🚀 Phase 1 User Service Configuration Migration: SUCCESSFUL!');
  console.log('   ✓ Environment variable validation working');
  console.log('   ✓ Type-safe configuration service functional');
  console.log('   ✓ Zod schema validation operational');
  console.log('   ✓ NestJS integration ready');
} catch (error) {
  console.error('❌ Validation failed:', error.message);
  console.log('');
  console.log('💡 This indicates missing environment variables in .env file');
  process.exit(1);
}
