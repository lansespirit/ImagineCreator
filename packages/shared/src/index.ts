// Shared utilities and types for ImagineCreator microservices

// Primary API response types (authoritative source)
export * from './types/api-response';

// Other interfaces (excluding duplicated API response types)
export * from './interfaces';

// Constants
export * from './constants';

// Testing utilities (for test environments only)
export * from './testing';

// Utils
export * from './utils';

// Events
export * from './events';

// User system specific exports
export * from './interfaces/user.interface';
export * from './exceptions/user.exceptions';

// Export API endpoints separately to avoid conflicts
export { API_ENDPOINTS } from './api';

// Re-export enum types after api-response to avoid conflicts
export * from './types/enums';
export * from './types/graphql';

// Type-safe configuration system (temporarily disabled due to dependency issues)
// export * from './config/env.schema';
// export * from './config/env.validator';
// export * from './config/type-safe-config.service';
// export * from './config/type-safe-config.module';
