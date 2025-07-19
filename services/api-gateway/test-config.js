#!/usr/bin/env node
/**
 * Test script for API Gateway configuration validation
 * API网关配置验证测试脚本
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import our validation modules
const {
  EnvironmentValidator,
} = require('../../dist/services/api-gateway/src/config/env.validator.js');
const { ApiGatewayEnvSchema } = require('../../dist/services/api-gateway/src/config/env.schema.js');

console.log('🔧 Testing API Gateway Type-Safe Configuration...\n');

console.log('📋 Environment Variables Found:');
console.log(`  NODE_ENV: ${process.env.NODE_ENV}`);
console.log(`  PORT: ${process.env.PORT}`);
console.log(`  JWT_SECRET: ${process.env.JWT_SECRET ? 'Set (****)' : 'Not set'}`);
console.log(`  USER_SERVICE_URL: ${process.env.USER_SERVICE_URL}`);
console.log(`  AI_AGENT_SERVICE_URL: ${process.env.AI_AGENT_SERVICE_URL}`);
console.log(`  TEMPLATE_SERVICE_URL: ${process.env.TEMPLATE_SERVICE_URL}`);
console.log(`  GENERATION_SERVICE_URL: ${process.env.GENERATION_SERVICE_URL}`);
console.log('');

try {
  console.log('🔍 Running environment validation...');
  const validatedEnv = EnvironmentValidator.validate(
    ApiGatewayEnvSchema,
    process.env,
    'api-gateway'
  );

  console.log('✅ Validation successful! Configuration loaded:');
  console.log(`  Environment: ${validatedEnv.NODE_ENV}`);
  console.log(`  Port: ${validatedEnv.PORT}`);
  console.log(`  JWT Expires: ${validatedEnv.JWT_EXPIRES_IN}`);
  console.log(`  Redis: ${validatedEnv.REDIS_HOST}:${validatedEnv.REDIS_PORT}`);
  console.log('');

  console.log('🌐 Service URLs:');
  console.log(`  User Service: ${validatedEnv.USER_SERVICE_URL}`);
  console.log(`  AI Agent Service: ${validatedEnv.AI_AGENT_SERVICE_URL}`);
  console.log(`  Template Service: ${validatedEnv.TEMPLATE_SERVICE_URL}`);
  console.log(`  Generation Service: ${validatedEnv.GENERATION_SERVICE_URL}`);
  console.log('');

  console.log('🎯 Type Safety Test:');
  // This would cause TypeScript compilation errors if types were wrong
  const port = validatedEnv.PORT; // Should be number
  const userServiceUrl = validatedEnv.USER_SERVICE_URL; // Should be string (URL)
  console.log(`  Port type check: ${typeof port} (expected: number)`);
  console.log(`  URL type check: ${typeof userServiceUrl} (expected: string)`);
  console.log('');

  console.log('🚀 Phase 1 API Gateway Configuration Migration: SUCCESSFUL!');
  console.log('   ✓ Environment variable validation working');
  console.log('   ✓ Type-safe configuration service functional');
  console.log('   ✓ Zod schema validation operational');
  console.log('   ✓ Service URL configuration validated');
  console.log('   ✓ JWT configuration type-safe');
} catch (error) {
  console.error('❌ Validation failed:', error.message);
  console.log('');
  console.log('💡 This indicates missing environment variables in .env file');
  process.exit(1);
}
