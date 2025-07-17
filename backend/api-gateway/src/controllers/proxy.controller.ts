import { Controller, All, Req, Res, Get, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from '../services/proxy.service';
import { JwtAuthGuard, Public } from '../auth/jwt-auth.guard';

@Controller()
@UseGuards(JwtAuthGuard)
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @Get('health')
  @Public()
  async getHealth(): Promise<{
    status: string;
    timestamp: string;
    services: Record<string, any>;
  }> {
    const servicesHealth = await this.proxyService.healthCheck();
    return {
      status: 'OK',
      timestamp: new Date().toISOString(),
      services: servicesHealth,
    };
  }

  @All('users')
  @Public() // User service handles its own auth
  async proxyToUserServiceBase(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    return this.proxyService.proxyRequest('user-service', req, res);
  }

  @All('users/*path')
  @Public() // User service handles its own auth
  async proxyToUserService(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    return this.proxyService.proxyRequest('user-service', req, res);
  }

  @All('ai-agents')
  async proxyToAiAgentServiceBase(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    return this.proxyService.proxyRequest('ai-agent-service', req, res);
  }

  @All('ai-agents/*path')
  async proxyToAiAgentService(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    return this.proxyService.proxyRequest('ai-agent-service', req, res);
  }

  @All('templates')
  async proxyToTemplateServiceBase(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    return this.proxyService.proxyRequest('template-service', req, res);
  }

  @All('templates/*path')
  async proxyToTemplateService(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    return this.proxyService.proxyRequest('template-service', req, res);
  }

  @All('generations')
  async proxyToGenerationServiceBase(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    return this.proxyService.proxyRequest('generation-service', req, res);
  }

  @All('generations/*path')
  async proxyToGenerationService(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    return this.proxyService.proxyRequest('generation-service', req, res);
  }
}