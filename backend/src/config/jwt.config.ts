import { registerAs } from '@nestjs/config';

export interface JwtConfigInterface {
  secret: string;
  expiresIn: string;
  refreshSecret: string;
  refreshExpiresIn: string;
  issuer: string;
  audience: string;
  algorithm: string;
}

export const jwtConfig = registerAs('jwt', (): JwtConfigInterface => ({
  secret: process.env.JWT_SECRET || (() => {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be defined in production');
    }
    return 'development-jwt-secret-change-in-production';
  })(),
  
  expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  
  refreshSecret: process.env.JWT_REFRESH_SECRET || (() => {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_REFRESH_SECRET must be defined in production');
    }
    return 'development-refresh-secret-change-in-production';
  })(),
  
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  
  issuer: process.env.JWT_ISSUER || 'ImagineCreator',
  audience: process.env.JWT_AUDIENCE || 'ImagineCreator-Users',
  algorithm: process.env.JWT_ALGORITHM || 'HS256',
}));