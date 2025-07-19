// API endpoint constants
export const API_ENDPOINTS = {
  AUTH: '/api/auth',
  USERS: '/api/users',
  TEMPLATES: '/api/templates',
  CATEGORIES: '/api/categories',
  GENERATION: '/api/generation',
  AI_AGENTS: '/api/ai-agents',
} as const;

// Legacy type re-exports for backward compatibility
export type { ApiResponse, PaginatedResponse, ErrorResponse } from '../types/api-response';
