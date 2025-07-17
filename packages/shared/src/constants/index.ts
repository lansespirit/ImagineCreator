// 共享常量
export const SERVICE_PORTS = {
  API_GATEWAY: 8090,
  USER_SERVICE: 8091,
  AI_AGENT_SERVICE: 8092,
  TEMPLATE_SERVICE: 8093,
  GENERATION_SERVICE: 8094,
} as const;

export const API_PREFIXES = {
  GATEWAY: '/api',
  USERS: '/api/users',
  AGENTS: '/api/agents',
  TEMPLATES: '/api/templates',
  GENERATION: '/api/generation',
} as const;