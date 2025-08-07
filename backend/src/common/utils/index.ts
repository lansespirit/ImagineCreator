// Utility functions for API responses
export const createApiResponse = <T>(
  success: boolean,
  data?: T,
  error?: string
): { success: boolean; data?: T; error?: string; timestamp: string } => {
  const response: { success: boolean; data?: T; error?: string; timestamp: string } = {
    success,
    timestamp: new Date().toISOString(),
  };

  // Only add optional properties if they are defined
  if (data !== undefined) {
    response.data = data;
  }
  if (error !== undefined) {
    response.error = error;
  }

  return response;
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15);
};

// Export type-safe utilities for working with enums and constants
export * from './type-safe-utils';
