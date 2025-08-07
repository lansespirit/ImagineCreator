import { Injectable, Logger } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { ConfigService } from '@nestjs/config';

/**
 * External services health indicator for monitoring third-party API availability
 */
@Injectable()
export class ExternalServicesHealthIndicator extends HealthIndicator {
  private readonly logger = new Logger(ExternalServicesHealthIndicator.name);
  private readonly httpTimeout = 5000; // 5 seconds timeout

  constructor(
    private readonly configService: ConfigService,
  ) {
    super();
  }

  /**
   * Check OpenAI API health
   */
  async checkOpenAI(key: string): Promise<HealthIndicatorResult> {
    const apiKey = this.configService.get('OPENAI_API_KEY');
    
    if (!apiKey) {
      return this.getStatus(key, true, {
        status: 'not_configured',
        message: 'OpenAI API key not configured - service disabled',
      });
    }

    try {
      const response = await this.makeHttpRequest('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'User-Agent': 'ImagineCreator-HealthCheck/1.0',
        },
      });

      const isHealthy = response.status >= 200 && response.status < 300;
      
      return this.getStatus(key, isHealthy, {
        status: isHealthy ? 'available' : 'unavailable',
        statusCode: response.status,
        responseTime: response.responseTime,
        lastChecked: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.warn('OpenAI health check failed:', error.message);
      return this.getStatus(key, false, {
        status: 'error',
        error: error.message,
        lastChecked: new Date().toISOString(),
      });
    }
  }

  /**
   * Check Stability AI API health
   */
  async checkStabilityAI(key: string): Promise<HealthIndicatorResult> {
    const apiKey = this.configService.get('STABILITY_API_KEY');
    const baseUrl = this.configService.get('STABILITY_BASE_URL', 'https://api.stability.ai');
    
    if (!apiKey) {
      return this.getStatus(key, true, {
        status: 'not_configured',
        message: 'Stability AI API key not configured - service disabled',
      });
    }

    try {
      const response = await this.makeHttpRequest(`${baseUrl}/v1/user/account`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'User-Agent': 'ImagineCreator-HealthCheck/1.0',
        },
      });

      const isHealthy = response.status >= 200 && response.status < 300;
      
      return this.getStatus(key, isHealthy, {
        status: isHealthy ? 'available' : 'unavailable',
        statusCode: response.status,
        responseTime: response.responseTime,
        baseUrl,
        lastChecked: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.warn('Stability AI health check failed:', error.message);
      return this.getStatus(key, false, {
        status: 'error',
        error: error.message,
        baseUrl,
        lastChecked: new Date().toISOString(),
      });
    }
  }

  /**
   * Check Stripe API health
   */
  async checkStripe(key: string): Promise<HealthIndicatorResult> {
    const secretKey = this.configService.get('STRIPE_SECRET_KEY');
    
    if (!secretKey) {
      return this.getStatus(key, true, {
        status: 'not_configured',
        message: 'Stripe secret key not configured - payment service disabled',
      });
    }

    try {
      const response = await this.makeHttpRequest('https://api.stripe.com/v1/account', {
        headers: {
          'Authorization': `Bearer ${secretKey}`,
          'User-Agent': 'ImagineCreator-HealthCheck/1.0',
        },
      });

      const isHealthy = response.status >= 200 && response.status < 300;
      
      return this.getStatus(key, isHealthy, {
        status: isHealthy ? 'available' : 'unavailable',
        statusCode: response.status,
        responseTime: response.responseTime,
        lastChecked: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.warn('Stripe health check failed:', error.message);
      return this.getStatus(key, false, {
        status: 'error',
        error: error.message,
        lastChecked: new Date().toISOString(),
      });
    }
  }

  /**
   * Check Redis availability (if enabled)
   */
  async checkRedis(key: string): Promise<HealthIndicatorResult> {
    const redisEnabled = this.configService.get('REDIS_ENABLED') === 'true';
    
    if (!redisEnabled) {
      return this.getStatus(key, true, {
        status: 'disabled',
        message: 'Redis not enabled - using in-memory cache',
      });
    }

    try {
      // For now, just check configuration
      const redisHost = this.configService.get('REDIS_HOST');
      const redisPort = this.configService.get('REDIS_PORT');
      
      if (!redisHost || !redisPort) {
        throw new Error('Redis host or port not configured');
      }

      // TODO: Implement actual Redis connection test when Redis client is available
      return this.getStatus(key, true, {
        status: 'configured',
        host: redisHost,
        port: redisPort,
        message: 'Redis configuration valid - actual connection test needed',
        lastChecked: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.warn('Redis health check failed:', error.message);
      return this.getStatus(key, false, {
        status: 'configuration_error',
        error: error.message,
        lastChecked: new Date().toISOString(),
      });
    }
  }

  /**
   * Check email service availability
   */
  async checkEmailService(key: string): Promise<HealthIndicatorResult> {
    const emailProvider = this.configService.get('EMAIL_PROVIDER', 'smtp');
    
    try {
      const emailConfig = {
        provider: emailProvider,
        fromAddress: this.configService.get('EMAIL_FROM_ADDRESS'),
        fromName: this.configService.get('EMAIL_FROM_NAME'),
      };

      let configValid = true;
      const missingConfig = [];

      if (!emailConfig.fromAddress) {
        missingConfig.push('EMAIL_FROM_ADDRESS');
        configValid = false;
      }

      if (emailProvider === 'smtp') {
        const smtpHost = this.configService.get('SMTP_HOST');
        const smtpPort = this.configService.get('SMTP_PORT');
        
        if (!smtpHost) missingConfig.push('SMTP_HOST');
        if (!smtpPort) missingConfig.push('SMTP_PORT');
        
        configValid = configValid && smtpHost && smtpPort;
        
        emailConfig['smtp'] = {
          host: smtpHost,
          port: smtpPort,
          secure: this.configService.get('SMTP_SECURE') === 'true',
        };
      }

      return this.getStatus(key, configValid, {
        status: configValid ? 'configured' : 'misconfigured',
        ...emailConfig,
        missingConfig: missingConfig.length > 0 ? missingConfig : undefined,
        lastChecked: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.warn('Email service health check failed:', error.message);
      return this.getStatus(key, false, {
        status: 'error',
        error: error.message,
        lastChecked: new Date().toISOString(),
      });
    }
  }

  /**
   * Make HTTP request with timeout and error handling
   */
  private async makeHttpRequest(url: string, options: any = {}): Promise<{
    status: number;
    responseTime: string;
  }> {
    const startTime = Date.now();
    
    try {
      // Use native fetch (available in Node.js 18+) or import node-fetch
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.httpTimeout);

      const response = await fetch(url, {
        method: 'GET',
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const responseTime = `${Date.now() - startTime}ms`;

      return {
        status: response.status,
        responseTime,
      };

    } catch (error) {
      const responseTime = `${Date.now() - startTime}ms`;
      
      if (error.name === 'AbortError') {
        throw new Error(`Request timeout after ${this.httpTimeout}ms`);
      }
      
      throw new Error(`Request failed: ${error.message} (${responseTime})`);
    }
  }

  /**
   * Check all external services at once
   */
  async checkAllServices(key: string): Promise<HealthIndicatorResult> {
    try {
      const [openai, stability, stripe, redis, email] = await Promise.allSettled([
        this.checkOpenAI('openai').catch(err => ({ status: false, error: err.message })),
        this.checkStabilityAI('stability').catch(err => ({ status: false, error: err.message })),
        this.checkStripe('stripe').catch(err => ({ status: false, error: err.message })),
        this.checkRedis('redis').catch(err => ({ status: false, error: err.message })),
        this.checkEmailService('email').catch(err => ({ status: false, error: err.message })),
      ]);

      const results = {
        openai: openai.status === 'fulfilled' ? openai.value : { error: openai.reason },
        stability: stability.status === 'fulfilled' ? stability.value : { error: stability.reason },
        stripe: stripe.status === 'fulfilled' ? stripe.value : { error: stripe.reason },
        redis: redis.status === 'fulfilled' ? redis.value : { error: redis.reason },
        email: email.status === 'fulfilled' ? email.value : { error: email.reason },
      };

      // Consider the check healthy if at least core services are working
      const criticalServices = ['openai', 'stability'];
      const criticalServicesHealthy = criticalServices.every(service => {
        const result = results[service];
        return !result.error && (result.status !== false);
      });

      return this.getStatus(key, criticalServicesHealthy, {
        services: results,
        summary: `${Object.keys(results).length} services checked`,
        lastChecked: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.error('External services health check failed:', error);
      throw new HealthCheckError('External services check failed', this.getStatus(key, false));
    }
  }
}