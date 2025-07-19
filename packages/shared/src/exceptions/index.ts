// Base exception class
export * from './base.exception';

// User-related exceptions
export * from './user.exceptions';

// Image generation exceptions
export * from './image-generation.exceptions';

// System and infrastructure exceptions
export * from './system.exceptions';

// File and storage exceptions
export * from './file.exceptions';

// Template exceptions
export * from './template.exceptions';

// Analytics exceptions
export * from './analytics.exceptions';

// Re-export common types for convenience
export type { ErrorMetadata } from './base.exception';
export { ErrorCode, ErrorSeverity, ErrorCategory } from '../types/enums';
