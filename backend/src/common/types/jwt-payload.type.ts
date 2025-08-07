/**
 * JWT payload interface
 */
export interface JwtPayload {
  sub: string;           // Subject (user ID)
  email: string;         // User email
  role: string;          // User role
  sessionId: string;     // Session ID for tracking
  iat?: number;          // Issued at timestamp
  exp?: number;          // Expiration timestamp
  aud?: string;          // Audience
  iss?: string;          // Issuer
}

/**
 * JWT refresh payload
 */
export interface JwtRefreshPayload {
  sub: string;           // Subject (user ID)
  sessionId: string;     // Session ID
  tokenType: 'refresh';  // Token type
  iat?: number;          // Issued at timestamp
  exp?: number;          // Expiration timestamp
}

/**
 * JWT token pair
 */
export interface JwtTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;     // Access token expiration in seconds
  tokenType: string;     // Usually 'Bearer'
}

/**
 * JWT configuration interface
 */
export interface JwtConfig {
  secret: string;
  expiresIn: string;
  refreshSecret: string;
  refreshExpiresIn: string;
  issuer: string;
  audience: string;
  algorithm?: string;
}

/**
 * JWT verification result
 */
export interface JwtVerificationResult {
  valid: boolean;
  payload?: JwtPayload;
  error?: string;
  expired?: boolean;
}

/**
 * Authenticated user interface (from JWT payload)
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  sessionId: string;
}

/**
 * JWT blacklist entry
 */
export interface JwtBlacklistEntry {
  jti: string;           // JWT ID
  userId: string;        // User ID
  expiresAt: Date;       // When the token expires
  reason?: string;       // Reason for blacklisting
  createdAt: Date;       // When blacklisted
}