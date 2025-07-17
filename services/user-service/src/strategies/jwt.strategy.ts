import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../user.service';
import { JwtPayload, UnauthorizedException, UserResponseDto } from '@imagine-creator/shared';
import { AppConfig } from '../config/app.config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly userService: UserService,
    configService: ConfigService<AppConfig>
  ) {
    const jwtConfig = configService.get('jwt', { infer: true });
    if (!jwtConfig) {
      throw new Error('JWT configuration is required');
    }
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtConfig.secret,
      issuer: configService.get('serviceName'),
      audience: 'imagine-creator',
    });
  }

  async validate(payload: JwtPayload): Promise<UserResponseDto> {
    try {
      const user = await this.userService.findById(payload.sub);
      return user;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
