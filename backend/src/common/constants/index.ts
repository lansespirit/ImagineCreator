// Service port constants - consistent across all services
export const SERVICE_PORTS = {
  API_GATEWAY: 8090,
  USER_SERVICE: 8091,
  AI_AGENT_SERVICE: 8092,
  TEMPLATE_SERVICE: 8093,
  GENERATION_SERVICE: 8094,
  ANALYTICS_SERVICE: 8095, // 新增的Analytics Service端口
} as const;

export const API_PREFIXES = {
  GATEWAY: '/api',
  USERS: '/api/users',
  AGENTS: '/api/agents',
  TEMPLATES: '/api/templates',
  GENERATION: '/api/generation',
  ANALYTICS: '/api/analytics', // 新增的Analytics API前缀
} as const;

// Export the comprehensive application configuration
export * from './app-config';

// Re-export for backward compatibility
export { SERVICE_PORTS as PORTS };
