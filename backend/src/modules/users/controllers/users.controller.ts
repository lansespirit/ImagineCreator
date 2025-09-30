import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from '../services/users.service';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { UserRole } from '../../../common/enums';
// Use concrete DTO classes to enable class-validator metadata
import { CreateUserDto } from '../dto/create-user.dto';
import { LoginDto } from '../dto/login.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { AuthResponseDto } from '../dto/auth-response.dto';
import { UserResponseDto } from '../dto/user-response.dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================

  @Post('auth/register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ 
    status: 201, 
    description: 'User registered successfully',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(
    @Body(ValidationPipe) createUserDto: CreateUserDto,
    @Request() req: any,
  ) {
    const user = await this.usersService.register(createUserDto, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });

    return {
      data: user,
      message: 'User registered successfully. Please verify your email.',
    };
  }

  @Post('auth/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successful',
    type: AuthResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body(ValidationPipe) loginDto: LoginDto,
    @Request() req: any,
  ) {
    const deviceInfo = {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
      deviceType: this.extractDeviceType(req.headers['user-agent']),
    };

    const authResponse = await this.usersService.login(loginDto, deviceInfo);

    return {
      data: authResponse,
      message: 'Login successful',
    };
  }

  @Post('auth/logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  async logout(
    @Request() req: any,
    @Body('allDevices') allDevices: boolean = false,
  ) {
    await this.usersService.logout(req.user.id, req.user.sessionId, allDevices);

    return {
      message: allDevices ? 'Logged out from all devices' : 'Logged out successfully',
    };
  }

  @Post('auth/refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ 
    status: 200, 
    description: 'Token refreshed successfully',
    type: AuthResponseDto,
  })
  async refreshToken(
    @Body('refreshToken') refreshToken: string,
  ) {
    const authResponse = await this.usersService.refreshToken(refreshToken);

    return {
      data: authResponse,
      message: 'Token refreshed successfully',
    };
  }

  // ==========================================
  // EMAIL VERIFICATION ENDPOINTS
  // ==========================================

  @Post('verify-email/send')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send email verification' })
  @ApiResponse({ status: 200, description: 'Verification email sent' })
  async sendEmailVerification(@Request() req: any) {
    await this.usersService.sendEmailVerification(req.user.id);

    return {
      message: 'Verification email sent successfully',
    };
  }

  @Post('verify-email/:token')
  @ApiOperation({ summary: 'Verify email address' })
  @ApiParam({ name: 'token', description: 'Email verification token' })
  @ApiResponse({ status: 200, description: 'Email verified successfully' })
  async verifyEmail(@Param('token') token: string) {
    await this.usersService.verifyEmail(token);

    return {
      message: 'Email verified successfully',
    };
  }

  // ==========================================
  // PASSWORD MANAGEMENT ENDPOINTS
  // ==========================================

  @Post('auth/forgot-password')
  @ApiOperation({ summary: 'Request password reset' })
  @ApiResponse({ status: 200, description: 'Password reset email sent' })
  async forgotPassword(@Body('email') email: string) {
    await this.usersService.forgotPassword(email);

    return {
      message: 'If the email exists, password reset instructions have been sent.',
    };
  }

  @Post('auth/reset-password')
  @ApiOperation({ summary: 'Reset password with token' })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  async resetPassword(
    @Body('token') token: string,
    @Body('newPassword') newPassword: string,
  ) {
    await this.usersService.resetPassword(token, newPassword);

    return {
      message: 'Password reset successfully. All sessions have been terminated.',
    };
  }

  // ==========================================
  // MULTI-FACTOR AUTHENTICATION ENDPOINTS
  // ==========================================

  @Post('mfa/enable')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Enable multi-factor authentication' })
  @ApiResponse({ status: 200, description: 'MFA setup initiated' })
  async enableMfa(@Request() req: any) {
    const mfaSetup = await this.usersService.enableMfa(req.user.id);

    return {
      data: mfaSetup,
      message: 'MFA setup initiated. Please verify with your authenticator app.',
    };
  }

  @Post('mfa/verify')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify and enable MFA' })
  @ApiResponse({ status: 200, description: 'MFA enabled successfully' })
  async verifyAndEnableMfa(
    @Body('mfaCode') mfaCode: string,
    @Request() req: any,
  ) {
    await this.usersService.verifyAndEnableMfa(req.user.id, mfaCode);

    return {
      message: 'MFA enabled successfully',
    };
  }

  @Post('mfa/disable')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Disable multi-factor authentication' })
  @ApiResponse({ status: 200, description: 'MFA disabled successfully' })
  async disableMfa(
    @Body('mfaCode') mfaCode: string,
    @Body('password') password: string,
    @Request() req: any,
  ) {
    await this.usersService.disableMfa(req.user.id, mfaCode, password);

    return {
      message: 'MFA disabled successfully',
    };
  }

  // ==========================================
  // USER PROFILE ENDPOINTS
  // ==========================================

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user profile' })
  @ApiResponse({ 
    status: 200, 
    description: 'User profile retrieved successfully',
    type: UserResponseDto,
  })
  async getProfile(@Request() req: any) {
    const user = await this.usersService.findById(req.user.id);

    return {
      data: user,
    };
  }

  @Put('profile')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({ 
    status: 200, 
    description: 'Profile updated successfully',
    type: UserResponseDto,
  })
  async updateProfile(
    @Body(ValidationPipe) updateUserDto: UpdateUserDto,
    @Request() req: any,
  ) {
    const user = await this.usersService.updateProfile(req.user.id, updateUserDto);

    return {
      data: user,
      message: 'Profile updated successfully',
    };
  }

  @Post('profile/change-password')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  async changePassword(
    @Body('currentPassword') currentPassword: string,
    @Body('newPassword') newPassword: string,
    @Request() req: any,
  ) {
    await this.usersService.changePassword(req.user.id, currentPassword, newPassword);

    return {
      message: 'Password changed successfully. All sessions have been terminated.',
    };
  }

  // ==========================================
  // SESSION MANAGEMENT ENDPOINTS
  // ==========================================

  @Get('sessions')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user sessions' })
  @ApiResponse({ status: 200, description: 'User sessions retrieved' })
  async getUserSessions(@Request() req: any) {
    const sessions = await this.usersService.getUserSessions(req.user.id);

    return {
      data: sessions,
    };
  }

  @Delete('sessions/:sessionId')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Terminate a specific session' })
  @ApiParam({ name: 'sessionId', description: 'Session ID to terminate' })
  @ApiResponse({ status: 200, description: 'Session terminated successfully' })
  async terminateSession(
    @Param('sessionId') sessionId: string,
    @Request() req: any,
  ) {
    await this.usersService.terminateSession(req.user.id, sessionId);

    return {
      message: 'Session terminated successfully',
    };
  }

  @Delete('sessions/others/terminate')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Terminate all other sessions' })
  @ApiResponse({ status: 200, description: 'All other sessions terminated' })
  async terminateOtherSessions(@Request() req: any) {
    await this.usersService.terminateOtherSessions(req.user.id, req.user.sessionId);

    return {
      message: 'All other sessions terminated successfully',
    };
  }

  // ==========================================
  // ADMIN ENDPOINTS
  // ==========================================

  @Get('admin/users')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all users (admin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  async getAllUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('role') role?: string,
  ) {
    const result = await this.usersService.getAllUsers({
      page,
      limit,
      search,
      status,
      role,
    });

    return {
      data: result.data,
      meta: result.meta,
    };
  }

  @Get('admin/users/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user by ID (admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'User retrieved successfully',
    type: UserResponseDto,
  })
  async getUserById(@Param('id') id: string) {
    const user = await this.usersService.findById(id);

    return {
      data: user,
    };
  }

  @Put('admin/users/:id/status')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user status (admin only)' })
  @ApiParam({ name: 'id', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  async updateUserStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('reason') reason?: string,
  ) {
    const user = await this.usersService.updateUserStatus(id, status, reason);

    return {
      data: user,
      message: `User status updated to ${status}`,
    };
  }

  @Get('admin/statistics')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user statistics (admin only)' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getUserStatistics() {
    const stats = await this.usersService.getUserStatistics();

    return {
      data: stats,
    };
  }

  // ==========================================
  // PRIVATE HELPER METHODS
  // ==========================================

  private extractDeviceType(userAgent?: string): string {
    if (!userAgent) return 'unknown';
    
    if (/mobile/i.test(userAgent)) return 'mobile';
    if (/tablet/i.test(userAgent)) return 'tablet';
    return 'desktop';
  }
}
