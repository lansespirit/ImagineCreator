import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Request,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserService } from './user.service';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import {
  CreateUserDtoValidation,
  LoginDtoValidation,
  UpdateUserDtoValidation,
} from './dto/user.dto';
import {
  ApiResponse,
  AuthResponseDto,
  UserResponseDto,
  UserRole,
} from '@imagine-creator/shared';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async register(
    @Body(ValidationPipe) createUserDto: CreateUserDtoValidation
  ): Promise<ApiResponse<UserResponseDto>> {
    const user = await this.userService.createUser(createUserDto);
    return {
      success: true,
      data: user,
      message: 'User registered successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body(ValidationPipe) loginDto: LoginDtoValidation
  ): Promise<ApiResponse<AuthResponseDto>> {
    const authResponse = await this.userService.login(loginDto);
    return {
      success: true,
      data: authResponse,
      message: 'Login successful',
      timestamp: new Date().toISOString(),
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshToken(
    @Body('refreshToken') refreshToken: string
  ): Promise<ApiResponse<AuthResponseDto>> {
    const authResponse = await this.userService.refreshToken(refreshToken);
    return {
      success: true,
      data: authResponse,
      message: 'Token refreshed successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  async getProfile(
    @Request() req: { user: UserResponseDto }
  ): Promise<ApiResponse<UserResponseDto>> {
    return {
      success: true,
      data: req.user,
      message: 'Profile retrieved successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Put('profile')
  @UseGuards(AuthGuard('jwt'))
  async updateProfile(
    @Request() req: { user: UserResponseDto },
    @Body(ValidationPipe) updateUserDto: UpdateUserDtoValidation
  ): Promise<ApiResponse<UserResponseDto>> {
    const user = await this.userService.updateUser(
      req.user.id,
      updateUserDto
    );
    return {
      success: true,
      data: user,
      message: 'Profile updated successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async getUserById(
    @Param('id') id: string
  ): Promise<ApiResponse<UserResponseDto>> {
    const user = await this.userService.findById(id);
    return {
      success: true,
      data: user,
      message: 'User retrieved successfully',
      timestamp: new Date().toISOString(),
    };
  }
}
