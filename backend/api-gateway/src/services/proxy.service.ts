import { Injectable, Logger, BadGatewayException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { Request, Response } from 'express';
import { AxiosRequestConfig, AxiosResponse } from 'axios';
import { firstValueFrom } from 'rxjs';
import { GatewayConfig, ServiceConfig } from '../config/gateway.config';

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name);
  private readonly services: ServiceConfig[];

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService<{ gateway: GatewayConfig }>
  ) {
    this.services = this.configService.get('gateway.services', { infer: true }) || [];
  }

  async proxyRequest(
    serviceName: string,
    req: Request,
    res: Response
  ): Promise<void> {
    const service = this.services.find(s => s.name === serviceName);
    if (!service) {
      throw new BadGatewayException(`Service ${serviceName} not found`);
    }

    const targetUrl = this.buildTargetUrl(service, req);
    const config: AxiosRequestConfig = {
      method: req.method as any,
      url: targetUrl,
      headers: this.buildHeaders(req),
      timeout: service.timeout,
      maxRedirects: 5,
      validateStatus: () => true, // Accept all status codes
    };

    // Add body for POST/PUT/PATCH requests
    if (req.body && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
      config.data = req.body;
    }

    // Add query parameters
    if (req.query && Object.keys(req.query).length > 0) {
      config.params = req.query;
    }

    try {
      this.logger.log(`Proxying ${req.method} ${req.path} to ${targetUrl}`);
      
      const response: AxiosResponse = await firstValueFrom(
        this.httpService.request(config)
      );

      // Forward response headers
      if (response.headers) {
        Object.keys(response.headers).forEach(key => {
          if (key.toLowerCase() !== 'transfer-encoding') {
            res.setHeader(key, response.headers[key]);
          }
        });
      }

      // Forward status code and body
      res.status(response.status).send(response.data);

    } catch (error: any) {
      this.logger.error(`Proxy error for ${serviceName}: ${error.message}`);
      
      if (error.response) {
        // Forward error response from service
        res.status(error.response.status).send(error.response.data);
      } else if (error.code === 'ECONNREFUSED') {
        throw new BadGatewayException(`Service ${serviceName} is unavailable`);
      } else {
        throw new BadGatewayException(`Proxy error: ${error.message}`);
      }
    }
  }

  private buildTargetUrl(service: ServiceConfig, req: Request): string {
    const baseUrl = service.url.replace(/\/$/, '');
    const path = req.path.replace(new RegExp(`^${service.prefix}`), '');
    return `${baseUrl}/api${service.prefix}${path}`;
  }

  private buildHeaders(req: Request): Record<string, string> {
    const headers: Record<string, string> = {};
    
    // Forward common headers
    const headersToForward = [
      'authorization',
      'content-type',
      'accept',
      'user-agent',
      'x-forwarded-for',
      'x-forwarded-host',
      'x-forwarded-proto',
      'x-request-id',
      'x-correlation-id',
    ];

    headersToForward.forEach(header => {
      const value = req.headers[header];
      if (value) {
        headers[header] = Array.isArray(value) ? value[0]! : value;
      }
    });

    // Add gateway-specific headers
    headers['x-gateway-forwarded'] = 'true';
    headers['x-forwarded-host'] = req.get('host') || 'localhost';

    return headers;
  }

  async healthCheck(): Promise<Record<string, any>> {
    const healthChecks = await Promise.allSettled(
      this.services.map(async (service) => {
        try {
          const response = await firstValueFrom(
            this.httpService.get(
              `${service.url}${service.healthCheck}`,
              { timeout: 5000 }
            )
          );
          return { [service.name]: { status: 'healthy', responseTime: response.config?.timeout || 5000 } };
        } catch (error: any) {
          return { [service.name]: { status: 'unhealthy', error: error.message } };
        }
      })
    );

    const result: Record<string, any> = {};
    healthChecks.forEach((check, index) => {
      if (check.status === 'fulfilled') {
        Object.assign(result, check.value);
      } else {
        result[this.services[index]!.name] = { status: 'error', error: check.reason };
      }
    });

    return result;
  }
}