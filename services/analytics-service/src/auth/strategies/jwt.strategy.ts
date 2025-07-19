import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  JwtPayload,
  UnauthorizedException,
  UserResponseDto,
  UserRole,
  UserStatus,
} from '@imagine-creator/shared';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    // Use environment variables for JWT configuration
    const jwtSecret = configService.get<string>('JWT_SECRET') || process.env['JWT_SECRET'];

    if (!jwtSecret) {
      throw new Error('JWT_SECRET configuration is required');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
      issuer: configService.get<string>('SERVICE_NAME') || 'analytics-service',
      audience: 'imagine-creator',
    });
  }

  async validate(payload: JwtPayload): Promise<UserResponseDto> {
    if (!payload.sub || !payload.email) {
      throw new UnauthorizedException('Invalid token payload');
    }

    // Return user object from JWT payload
    // Analytics service doesn't need to validate against database
    const user: UserResponseDto = {
      id: payload.sub,
      email: payload.email,
      firstName: '',
      lastName: '',
      fullName: payload.email,
      role: payload.role || UserRole.USER,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return user;
  }
}
