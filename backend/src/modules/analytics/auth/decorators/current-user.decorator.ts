import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserResponseDto } from '../../../common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): UserResponseDto => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  }
);
