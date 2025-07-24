// Shared utilities and types for ImagineCreator microservices

// Primary API response types (authoritative source)
export * from './types/api-response';

// NEW: Domain-organized enums (v2.0 architecture) - PRIMARY SOURCE
export * from './enums';
export * from './types/graphql';

// Enhanced type definitions for comprehensive user service
export * from './types/subscription';
export * from './types/security';

// Business logic interfaces (DTOs and API contracts)
export * from './interfaces';

// User system specific exports (DTOs, not entities)
export * from './interfaces/user.interface';
export * from './exceptions/user.exceptions';

// Export API endpoints separately to avoid conflicts
export { API_ENDPOINTS } from './api';

// Constants and configuration
export * from './constants';

// Testing utilities (for test environments only)
export * from './testing';

// Utils
export * from './utils';

// Events
export * from './events';

// Type-safe configuration system (temporarily disabled due to dependency issues)
// export * from './config/env.schema';
// export * from './config/env.validator';
// export * from './config/type-safe-config.service';
// export * from './config/type-safe-config.module';
