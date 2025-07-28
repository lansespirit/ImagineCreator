# Notification Service - Architecture

## System Architecture Overview

The Notification Service implements a distributed, cloud-native architecture
designed to provide reliable multi-channel communication, intelligent delivery
optimization, and comprehensive user engagement features for the ImagineCreator
ecosystem. The service follows an event-driven microservices pattern with
advanced templating, preference management, and analytics capabilities.

## Core Architecture Pattern

### 1. Layered Architecture Overview

```typescript
┌─────────────────────────────────────────────────────────────────┐
│                        Client Applications                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Web Frontend  │  │   Mobile Apps   │  │  External APIs  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              Notification Service API Layer (Port 8096)        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  RESTful API    │  │   GraphQL API   │  │  WebSocket API  │ │
│  │ (Management)    │  │   (Queries)     │  │  (Real-time)    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Application Services Layer                    │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Notification   │  │   Template      │  │  Preference     │ │
│  │   Controller    │  │   Controller    │  │   Controller    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Campaign      │  │   Analytics     │  │   Compliance    │ │
│  │   Controller    │  │   Controller    │  │   Controller    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Processing Engine Layer                     │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │            Multi-Channel Delivery Pipeline                  │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │ │
│  │  │   Email     │ │    SMS      │ │   Push      │           │ │
│  │  │  Processor  │ │  Processor  │ │  Processor  │           │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘           │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │ │
│  │  │   In-App    │ │  Webhook    │ │   A/B Test  │           │ │
│  │  │  Processor  │ │  Processor  │ │  Processor  │           │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘           │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    External Providers Layer                   │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Email Providers│  │   SMS Providers │  │  Push Providers │ │
│  │ SendGrid/SES/MG  │  │ Twilio/AWS SNS  │  │   FCM/APNS      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Data Storage Layer                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Metadata      │  │     Cache       │  │   Templates     │ │
│  │  (PostgreSQL)   │  │    (Redis)      │  │   (MongoDB)     │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐                      │
│  │   Analytics     │  │    Queue        │                      │
│  │ (ClickHouse)    │  │   (Redis)       │                      │
│  └─────────────────┘  └─────────────────┘                      │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Event-Driven Notification Pipeline

```typescript
// Complete notification processing and delivery pipeline
┌─────────────────────────────────────────────────────────────────┐
│                  Notification Processing Pipeline              │
│                                                                 │
│  Event Trigger (User Action, System Event, Schedule)          │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     1. Event Reception & Validation       │
│  │  Event Ingestion│ ──► ● Event type validation               │
│  │  & Validation   │     ● User preference checking           │
│  └─────────────────┘     ● Rate limiting and deduplication    │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     2. Template Selection & Rendering     │
│  │  Template       │ ──► ● Template matching by event type     │
│  │  Engine         │     ● Variable substitution and i18n     │
│  └─────────────────┘     ● Content personalization           │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     3. Channel Selection & Optimization   │
│  │  Delivery       │ ──► ● Channel preference evaluation       │
│  │  Optimizer      │     ● Timing optimization (user zones)   │
│  └─────────────────┘     ● A/B testing variant selection      │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     4. Multi-Channel Delivery            │
│  │  Channel        │ ──► ● Parallel processing for channels   │
│  │  Processors     │     ● Provider failover handling         │
│  └─────────────────┘     ● Delivery status tracking          │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     5. Analytics & Feedback Collection   │
│  │  Analytics      │ ──► ● Delivery tracking and metrics      │
│  │  Collector      │     ● Engagement measurement             │
│  └─────────────────┘     ● Performance optimization data     │
│       │                                                         │
│       ▼                                                         │
│   Notification Delivered & Tracked                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components Architecture

### 1. Notification Management Controller

```typescript
@Controller('/api/v1/notifications')
export class NotificationController {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly templateService: TemplateService,
    private readonly preferenceService: PreferenceService,
    private readonly analyticsService: AnalyticsService
  ) {}

  @Post('/send')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  async sendNotification(
    @Body() notificationDto: CreateNotificationDto,
    @User() user: UserContext
  ): Promise<NotificationResponseDto> {
    const startTime = Date.now();

    try {
      // 1. Validate notification request
      await this.validateNotificationRequest(notificationDto, user);

      // 2. Generate unique notification ID
      const notificationId = this.generateNotificationId();

      // 3. Create notification record
      const notification = await this.notificationService.createNotification({
        id: notificationId,
        createdBy: user.id,
        type: notificationDto.type,
        recipients: notificationDto.recipients,
        templateId: notificationDto.templateId,
        variables: notificationDto.variables,
        channels: notificationDto.channels,
        priority: notificationDto.priority || 'normal',
        scheduledFor: notificationDto.scheduledFor,
        metadata: notificationDto.metadata,
      });

      // 4. Process notification based on type
      if (
        notificationDto.scheduledFor &&
        new Date(notificationDto.scheduledFor) > new Date()
      ) {
        // Schedule for later delivery
        await this.scheduleNotification(notification);

        return {
          notificationId,
          status: 'scheduled',
          scheduledFor: notificationDto.scheduledFor,
          processingTime: Date.now() - startTime,
        };
      } else {
        // Process immediately
        const result = await this.processImmediateNotification(notification);

        return {
          notificationId,
          status: 'processing',
          channels: result.channels,
          estimatedDelivery: result.estimatedDelivery,
          processingTime: Date.now() - startTime,
        };
      }
    } catch (error) {
      this.logger.error(
        `Notification creation failed for user ${user.id}`,
        error
      );
      throw new BadRequestException(
        `Failed to create notification: ${error.message}`
      );
    }
  }

  @Post('/send/bulk')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async sendBulkNotification(
    @Body() bulkDto: BulkNotificationDto,
    @User() user: UserContext
  ): Promise<BulkNotificationResponseDto> {
    try {
      // 1. Validate bulk operation limits
      await this.validateBulkLimits(bulkDto, user);

      // 2. Create batch job for processing
      const batchId = this.generateBatchId();
      const batch = await this.notificationService.createBulkJob({
        id: batchId,
        createdBy: user.id,
        templateId: bulkDto.templateId,
        audienceSegments: bulkDto.audienceSegments,
        channels: bulkDto.channels,
        scheduledFor: bulkDto.scheduledFor,
        abTestConfig: bulkDto.abTestConfig,
      });

      // 3. Queue batch processing
      await this.queueBulkProcessing(batch);

      return {
        batchId,
        status: 'queued',
        estimatedRecipients: batch.estimatedRecipients,
        estimatedProcessingTime: batch.estimatedProcessingTime,
        trackingUrl: this.generateTrackingUrl(batchId),
      };
    } catch (error) {
      this.logger.error(`Bulk notification failed for user ${user.id}`, error);
      throw new BadRequestException(
        `Bulk notification failed: ${error.message}`
      );
    }
  }

  @Get('/:notificationId/status')
  @UseGuards(JwtAuthGuard)
  async getNotificationStatus(
    @Param('notificationId') notificationId: string,
    @User() user: UserContext
  ): Promise<NotificationStatusDto> {
    try {
      // 1. Get notification metadata
      const notification =
        await this.notificationService.getNotification(notificationId);

      if (!notification) {
        throw new NotFoundException('Notification not found');
      }

      // 2. Check access permissions
      await this.checkNotificationAccess(notification, user);

      // 3. Get current status from all channels
      const channelStatuses = await Promise.all(
        notification.channels.map(async channel => {
          const status = await this.getChannelDeliveryStatus(
            notificationId,
            channel
          );
          return {
            channel,
            status: status.status,
            deliveredAt: status.deliveredAt,
            openedAt: status.openedAt,
            clickedAt: status.clickedAt,
            error: status.error,
          };
        })
      );

      // 4. Calculate overall status
      const overallStatus = this.calculateOverallStatus(channelStatuses);

      return {
        notificationId,
        overallStatus,
        channels: channelStatuses,
        createdAt: notification.createdAt,
        sentAt: notification.sentAt,
        analytics: await this.getNotificationAnalytics(notificationId),
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(
        `Failed to get notification status for ${notificationId}`,
        error
      );
      throw new InternalServerErrorException(
        'Failed to get notification status'
      );
    }
  }

  @Post('/:notificationId/cancel')
  @UseGuards(JwtAuthGuard)
  async cancelNotification(
    @Param('notificationId') notificationId: string,
    @User() user: UserContext
  ): Promise<CancelNotificationResponseDto> {
    try {
      // 1. Get notification
      const notification =
        await this.notificationService.getNotification(notificationId);

      if (!notification) {
        throw new NotFoundException('Notification not found');
      }

      // 2. Check permissions
      await this.checkNotificationAccess(notification, user);

      // 3. Validate cancellation eligibility
      if (!this.canCancelNotification(notification)) {
        throw new BadRequestException(
          'Notification cannot be cancelled at this stage'
        );
      }

      // 4. Cancel scheduled or in-progress notification
      const cancelResult =
        await this.notificationService.cancelNotification(notificationId);

      return {
        notificationId,
        cancelled: cancelResult.cancelled,
        affectedChannels: cancelResult.affectedChannels,
        refundAmount: cancelResult.refundAmount,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(
        `Failed to cancel notification ${notificationId}`,
        error
      );
      throw new InternalServerErrorException('Failed to cancel notification');
    }
  }

  private async processImmediateNotification(
    notification: NotificationEntity
  ): Promise<ProcessingResult> {
    // 1. Get user preferences for all recipients
    const recipientPreferences = await Promise.all(
      notification.recipients.map(async recipientId => {
        return this.preferenceService.getUserPreferences(
          recipientId,
          notification.type
        );
      })
    );

    // 2. Filter recipients by preferences and compliance
    const eligibleRecipients = await this.filterEligibleRecipients(
      notification.recipients,
      recipientPreferences,
      notification.channels
    );

    // 3. Get and render templates for each channel
    const renderedTemplates = await Promise.all(
      notification.channels.map(async channel => {
        const template = await this.templateService.getTemplate(
          notification.templateId,
          channel,
          notification.variables.language || 'en'
        );

        return {
          channel,
          template: await this.templateService.renderTemplate(
            template,
            notification.variables
          ),
        };
      })
    );

    // 4. Queue delivery for each channel
    const deliveryJobs = await Promise.all(
      notification.channels.map(async channel => {
        const channelRecipients = eligibleRecipients.filter(recipient =>
          recipient.channels.includes(channel)
        );

        if (channelRecipients.length === 0) return null;

        return this.queueChannelDelivery({
          notificationId: notification.id,
          channel,
          recipients: channelRecipients,
          template: renderedTemplates.find(t => t.channel === channel)
            ?.template,
          priority: notification.priority,
        });
      })
    );

    return {
      channels: notification.channels,
      estimatedDelivery: this.calculateEstimatedDelivery(notification.priority),
      queuedJobs: deliveryJobs.filter(Boolean),
    };
  }

  private async validateNotificationRequest(
    dto: CreateNotificationDto,
    user: UserContext
  ): Promise<void> {
    // 1. Check rate limits
    await this.checkRateLimits(user.id, dto.type);

    // 2. Validate template exists and user has access
    await this.templateService.validateTemplateAccess(dto.templateId, user.id);

    // 3. Validate recipients
    if (dto.recipients.length > this.getMaxRecipients(user.role)) {
      throw new BadRequestException('Recipient limit exceeded');
    }

    // 4. Validate channels
    const invalidChannels = dto.channels.filter(
      channel => !this.isValidChannel(channel)
    );

    if (invalidChannels.length > 0) {
      throw new BadRequestException(
        `Invalid channels: ${invalidChannels.join(', ')}`
      );
    }

    // 5. Check compliance requirements
    await this.validateComplianceRequirements(dto);
  }

  private generateNotificationId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateBatchId(): string {
    return `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

### 2. Multi-Channel Delivery Engine

```typescript
@Injectable()
export class DeliveryEngine {
  private readonly logger = new Logger(DeliveryEngine.name);
  private readonly channelProcessors: Map<string, ChannelProcessor>;

  constructor(
    private readonly emailService: EmailDeliveryService,
    private readonly smsService: SmsDeliveryService,
    private readonly pushService: PushDeliveryService,
    private readonly inAppService: InAppDeliveryService,
    private readonly webhookService: WebhookDeliveryService,
    private readonly analyticsService: AnalyticsService,
    private readonly configService: ConfigService
  ) {
    this.initializeChannelProcessors();
  }

  @Process('notification-delivery')
  async processNotificationDelivery(
    job: Job<DeliveryJobData>
  ): Promise<DeliveryResult> {
    const { notificationId, channel, recipients, template, priority } =
      job.data;

    try {
      this.logger.log(
        `Processing ${channel} delivery for notification ${notificationId}`
      );

      // 1. Get channel processor
      const processor = this.channelProcessors.get(channel);
      if (!processor) {
        throw new Error(`No processor found for channel: ${channel}`);
      }

      // 2. Prepare delivery context
      const deliveryContext: DeliveryContext = {
        notificationId,
        channel,
        template,
        priority,
        timestamp: new Date(),
        metadata: job.data.metadata || {},
      };

      // 3. Process recipients in batches
      const batchSize = this.getBatchSize(channel, priority);
      const recipientBatches = this.chunkArray(recipients, batchSize);

      const deliveryResults: ChannelDeliveryResult[] = [];

      for (const batch of recipientBatches) {
        const batchResult = await this.processBatch(
          processor,
          batch,
          deliveryContext
        );
        deliveryResults.push(...batchResult);

        // Rate limiting between batches
        if (recipientBatches.indexOf(batch) < recipientBatches.length - 1) {
          await this.delay(this.getBatchDelay(channel));
        }
      }

      // 4. Aggregate results
      const result: DeliveryResult = {
        notificationId,
        channel,
        totalRecipients: recipients.length,
        successful: deliveryResults.filter(r => r.success).length,
        failed: deliveryResults.filter(r => !r.success).length,
        results: deliveryResults,
        processingTime: Date.now() - job.timestamp,
        cost: this.calculateDeliveryCost(channel, deliveryResults),
      };

      // 5. Record analytics
      await this.recordDeliveryAnalytics(result);

      // 6. Handle failed deliveries
      const failedResults = deliveryResults.filter(r => !r.success);
      if (failedResults.length > 0) {
        await this.handleFailedDeliveries(failedResults, deliveryContext);
      }

      this.logger.log(
        `Completed ${channel} delivery: ${result.successful}/${result.totalRecipients} successful`
      );

      return result;
    } catch (error) {
      this.logger.error(
        `Delivery processing failed for ${notificationId}`,
        error
      );

      // Record failure
      await this.recordDeliveryFailure(job.data, error);

      throw error;
    }
  }

  private async processBatch(
    processor: ChannelProcessor,
    recipients: RecipientData[],
    context: DeliveryContext
  ): Promise<ChannelDeliveryResult[]> {
    const results: ChannelDeliveryResult[] = [];

    // Process recipients in parallel with concurrency limit
    const concurrencyLimit = this.getConcurrencyLimit(context.channel);
    const semaphore = new Semaphore(concurrencyLimit);

    const promises = recipients.map(async recipient => {
      return semaphore.acquire(async () => {
        try {
          const result = await processor.deliver({
            recipient,
            template: context.template,
            variables: recipient.variables || {},
            metadata: {
              ...context.metadata,
              notificationId: context.notificationId,
              channel: context.channel,
            },
          });

          results.push({
            recipientId: recipient.id,
            success: true,
            deliveredAt: new Date(),
            messageId: result.messageId,
            providerResponse: result.providerResponse,
          });
        } catch (error) {
          this.logger.error(
            `Delivery failed for recipient ${recipient.id} on ${context.channel}`,
            error
          );

          results.push({
            recipientId: recipient.id,
            success: false,
            error: error.message,
            failureReason: this.categorizeFailure(error),
            retryable: this.isRetryableError(error),
          });
        }
      });
    });

    await Promise.all(promises);
    return results;
  }

  private initializeChannelProcessors(): void {
    this.channelProcessors = new Map([
      ['email', new EmailChannelProcessor(this.emailService)],
      ['sms', new SmsChannelProcessor(this.smsService)],
      ['push', new PushChannelProcessor(this.pushService)],
      ['in_app', new InAppChannelProcessor(this.inAppService)],
      ['webhook', new WebhookChannelProcessor(this.webhookService)],
    ]);
  }

  private getBatchSize(channel: string, priority: string): number {
    const baseSizes = {
      email: 100,
      sms: 50,
      push: 1000,
      in_app: 500,
      webhook: 20,
    };

    const priorityMultiplier = priority === 'high' ? 1.5 : 1;
    return Math.floor((baseSizes[channel] || 100) * priorityMultiplier);
  }

  private getBatchDelay(channel: string): number {
    const baseDelays = {
      email: 1000, // 1 second
      sms: 2000, // 2 seconds
      push: 100, // 100ms
      in_app: 50, // 50ms
      webhook: 500, // 500ms
    };

    return baseDelays[channel] || 1000;
  }

  private getConcurrencyLimit(channel: string): number {
    const limits = {
      email: 10,
      sms: 5,
      push: 50,
      in_app: 100,
      webhook: 3,
    };

    return limits[channel] || 10;
  }

  private calculateDeliveryCost(
    channel: string,
    results: ChannelDeliveryResult[]
  ): number {
    const successfulDeliveries = results.filter(r => r.success).length;
    const costs = {
      email: 0.0001, // $0.0001 per email
      sms: 0.02, // $0.02 per SMS
      push: 0.00005, // $0.00005 per push
      in_app: 0.000001, // $0.000001 per in-app
      webhook: 0.001, // $0.001 per webhook
    };

    return (costs[channel] || 0) * successfulDeliveries;
  }

  private chunkArray<T>(array: T[], chunkSize: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private categorizeFailure(error: any): string {
    if (error.code === 'INVALID_RECIPIENT') return 'invalid_recipient';
    if (error.code === 'RATE_LIMITED') return 'rate_limited';
    if (error.code === 'PROVIDER_ERROR') return 'provider_error';
    if (error.code === 'TEMPLATE_ERROR') return 'template_error';
    return 'unknown_error';
  }

  private isRetryableError(error: any): boolean {
    const retryableCodes = [
      'RATE_LIMITED',
      'PROVIDER_TIMEOUT',
      'NETWORK_ERROR',
      'TEMPORARY_FAILURE',
    ];
    return retryableCodes.includes(error.code);
  }
}

// Channel processor implementations
class EmailChannelProcessor implements ChannelProcessor {
  constructor(private readonly emailService: EmailDeliveryService) {}

  async deliver(params: DeliveryParams): Promise<DeliveryResult> {
    const { recipient, template, variables, metadata } = params;

    // 1. Prepare email content
    const emailContent = {
      to: recipient.email,
      subject: template.subject,
      html: template.html,
      text: template.text,
      from: template.from || this.getDefaultSender(),
      replyTo: template.replyTo,
      headers: {
        'X-Notification-ID': metadata.notificationId,
        'X-Channel': metadata.channel,
        'X-Recipient-ID': recipient.id,
      },
    };

    // 2. Add tracking pixels and links
    if (template.trackOpens) {
      emailContent.html = this.addTrackingPixel(emailContent.html, metadata);
    }

    if (template.trackClicks) {
      emailContent.html = this.addClickTracking(emailContent.html, metadata);
    }

    // 3. Send via email service with provider failover
    try {
      const result = await this.emailService.sendWithFailover(emailContent);

      return {
        messageId: result.messageId,
        providerResponse: result.providerResponse,
        trackingId: result.trackingId,
      };
    } catch (error) {
      throw new DeliveryError('Email delivery failed', error);
    }
  }

  private addTrackingPixel(html: string, metadata: any): string {
    const trackingUrl = `https://api.imaginecreator.com/notifications/track/open/${metadata.notificationId}/${metadata.recipient.id}`;
    const trackingPixel = `<img src="${trackingUrl}" width="1" height="1" style="display:none;">`;

    return html.replace('</body>', `${trackingPixel}</body>`);
  }

  private addClickTracking(html: string, metadata: any): string {
    // Replace all links with tracking URLs
    return html.replace(/<a\s+href="([^"]+)"/g, (match, url) => {
      const trackingUrl = this.generateClickTrackingUrl(url, metadata);
      return `<a href="${trackingUrl}"`;
    });
  }

  private generateClickTrackingUrl(originalUrl: string, metadata: any): string {
    const encodedUrl = encodeURIComponent(originalUrl);
    return `https://api.imaginecreator.com/notifications/track/click/${metadata.notificationId}/${metadata.recipient.id}?url=${encodedUrl}`;
  }

  private getDefaultSender(): string {
    return 'notifications@imaginecreator.com';
  }
}

class SmsChannelProcessor implements ChannelProcessor {
  constructor(private readonly smsService: SmsDeliveryService) {}

  async deliver(params: DeliveryParams): Promise<DeliveryResult> {
    const { recipient, template, variables, metadata } = params;

    // 1. Prepare SMS content
    const smsContent = {
      to: recipient.phone,
      message: template.text,
      from: template.from || this.getDefaultSender(),
      metadata: {
        notificationId: metadata.notificationId,
        recipientId: recipient.id,
      },
    };

    // 2. Add unsubscribe link if required
    if (template.includeUnsubscribe) {
      const unsubscribeUrl = this.generateUnsubscribeUrl(recipient.id);
      smsContent.message += `\n\nReply STOP or visit: ${unsubscribeUrl}`;
    }

    // 3. Send via SMS service with provider failover
    try {
      const result = await this.smsService.sendWithFailover(smsContent);

      return {
        messageId: result.messageId,
        providerResponse: result.providerResponse,
        cost: result.cost,
      };
    } catch (error) {
      throw new DeliveryError('SMS delivery failed', error);
    }
  }

  private getDefaultSender(): string {
    return 'ImagineCreator';
  }

  private generateUnsubscribeUrl(recipientId: string): string {
    return `https://imaginecreator.com/unsubscribe/${recipientId}`;
  }
}

class PushChannelProcessor implements ChannelProcessor {
  constructor(private readonly pushService: PushDeliveryService) {}

  async deliver(params: DeliveryParams): Promise<DeliveryResult> {
    const { recipient, template, variables, metadata } = params;

    // 1. Prepare push notification content
    const pushContent = {
      tokens: recipient.pushTokens,
      title: template.title,
      body: template.body,
      data: {
        ...template.data,
        notificationId: metadata.notificationId,
        recipientId: recipient.id,
      },
      options: {
        badge: template.badge,
        sound: template.sound || 'default',
        clickAction: template.clickAction,
        image: template.image,
        priority: template.priority || 'normal',
      },
    };

    // 2. Platform-specific customization
    if (recipient.platform === 'ios') {
      pushContent.options.aps = {
        alert: {
          title: pushContent.title,
          body: pushContent.body,
        },
        badge: pushContent.options.badge,
        sound: pushContent.options.sound,
      };
    }

    // 3. Send via push service
    try {
      const result = await this.pushService.sendToTokens(pushContent);

      return {
        messageId: result.messageId,
        providerResponse: result.providerResponse,
        delivered: result.successCount,
        failed: result.failureCount,
      };
    } catch (error) {
      throw new DeliveryError('Push notification delivery failed', error);
    }
  }
}

// Semaphore implementation for concurrency control
class Semaphore {
  private permits: number;
  private waiting: Array<() => void> = [];

  constructor(permits: number) {
    this.permits = permits;
  }

  async acquire<T>(action: () => Promise<T>): Promise<T> {
    if (this.permits > 0) {
      this.permits--;
      try {
        return await action();
      } finally {
        this.release();
      }
    } else {
      return new Promise<T>(resolve => {
        this.waiting.push(async () => {
          this.permits--;
          try {
            const result = await action();
            resolve(result);
          } finally {
            this.release();
          }
        });
      });
    }
  }

  private release(): void {
    this.permits++;
    const next = this.waiting.shift();
    if (next) {
      next();
    }
  }
}
```

### 3. Template Management System

```typescript
@Injectable()
export class TemplateService {
  private readonly logger = new Logger(TemplateService.name);

  constructor(
    private readonly templateRepository: TemplateRepository,
    private readonly templateEngine: TemplateEngine,
    private readonly cacheService: CacheService,
    private readonly validationService: ValidationService,
    private readonly versionService: VersionService
  ) {}

  async createTemplate(
    createDto: CreateTemplateDto,
    user: UserContext
  ): Promise<TemplateEntity> {
    try {
      // 1. Validate template structure and content
      await this.validateTemplateContent(createDto);

      // 2. Generate template ID and initial version
      const templateId = this.generateTemplateId();
      const version = '1.0.0';

      // 3. Process template content for all channels
      const processedChannels = await Promise.all(
        Object.entries(createDto.channels).map(async ([channel, content]) => {
          return {
            channel,
            content: await this.processTemplateContent(content, channel),
          };
        })
      );

      // 4. Create template record
      const template = await this.templateRepository.create({
        id: templateId,
        name: createDto.name,
        description: createDto.description,
        type: createDto.type,
        category: createDto.category,
        channels: processedChannels.reduce((acc, { channel, content }) => {
          acc[channel] = content;
          return acc;
        }, {}),
        variables: createDto.variables,
        metadata: {
          createdBy: user.id,
          version,
          createdAt: new Date(),
          tags: createDto.tags || [],
        },
        isActive: true,
        isPublic: createDto.isPublic || false,
      });

      // 5. Create version record
      await this.versionService.createVersion({
        templateId,
        version,
        changes: 'Initial template creation',
        createdBy: user.id,
        content: template.channels,
      });

      // 6. Clear cache for template queries
      await this.cacheService.del(`templates:user:${user.id}:*`);

      this.logger.log(`Template created: ${templateId} by user ${user.id}`);

      return template;
    } catch (error) {
      this.logger.error('Template creation failed', error);
      throw new BadRequestException(
        `Template creation failed: ${error.message}`
      );
    }
  }

  async getTemplate(
    templateId: string,
    channel?: string,
    language?: string
  ): Promise<TemplateContent> {
    try {
      // 1. Check cache first
      const cacheKey = `template:${templateId}:${channel}:${language || 'default'}`;
      const cached = await this.cacheService.get<TemplateContent>(cacheKey);

      if (cached) {
        return cached;
      }

      // 2. Get template from database
      const template = await this.templateRepository.findById(templateId);

      if (!template || !template.isActive) {
        throw new NotFoundException('Template not found');
      }

      // 3. Get channel-specific content
      let channelContent;
      if (channel) {
        channelContent = template.channels[channel];
        if (!channelContent) {
          throw new BadRequestException(
            `Template does not support channel: ${channel}`
          );
        }
      } else {
        channelContent = template.channels;
      }

      // 4. Apply localization if needed
      if (language && language !== 'en') {
        channelContent = await this.localizeContent(channelContent, language);
      }

      // 5. Prepare response
      const templateContent: TemplateContent = {
        id: templateId,
        name: template.name,
        type: template.type,
        content: channelContent,
        variables: template.variables,
        metadata: template.metadata,
      };

      // 6. Cache the result
      await this.cacheService.set(cacheKey, templateContent, 3600); // 1 hour

      return templateContent;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`Failed to get template ${templateId}`, error);
      throw new InternalServerErrorException('Failed to get template');
    }
  }

  async renderTemplate(
    template: TemplateContent,
    variables: Record<string, any>
  ): Promise<RenderedTemplate> {
    try {
      // 1. Validate required variables
      this.validateRequiredVariables(template.variables, variables);

      // 2. Prepare template context
      const context = {
        ...variables,
        // Add system variables
        timestamp: new Date().toISOString(),
        year: new Date().getFullYear(),
        // Add helper functions
        helpers: {
          formatDate: (date: string, format?: string) =>
            this.formatDate(date, format),
          formatCurrency: (amount: number, currency?: string) =>
            this.formatCurrency(amount, currency),
          pluralize: (count: number, singular: string, plural?: string) =>
            this.pluralize(count, singular, plural),
        },
      };

      // 3. Render content based on channel type
      if (typeof template.content === 'string') {
        // Single channel template
        const rendered = await this.templateEngine.render(
          template.content,
          context
        );

        return {
          content: rendered,
          variables: context,
          renderedAt: new Date(),
        };
      } else {
        // Multi-channel template
        const renderedChannels: Record<string, any> = {};

        for (const [channel, content] of Object.entries(template.content)) {
          if (typeof content === 'object') {
            // Render each property of the channel content
            const renderedContent: any = {};
            for (const [prop, propContent] of Object.entries(content)) {
              if (typeof propContent === 'string') {
                renderedContent[prop] = await this.templateEngine.render(
                  propContent,
                  context
                );
              } else {
                renderedContent[prop] = propContent;
              }
            }
            renderedChannels[channel] = renderedContent;
          } else if (typeof content === 'string') {
            renderedChannels[channel] = await this.templateEngine.render(
              content,
              context
            );
          } else {
            renderedChannels[channel] = content;
          }
        }

        return {
          content: renderedChannels,
          variables: context,
          renderedAt: new Date(),
        };
      }
    } catch (error) {
      this.logger.error('Template rendering failed', error);
      throw new BadRequestException(
        `Template rendering failed: ${error.message}`
      );
    }
  }

  async updateTemplate(
    templateId: string,
    updateDto: UpdateTemplateDto,
    user: UserContext
  ): Promise<TemplateEntity> {
    try {
      // 1. Get existing template
      const existingTemplate =
        await this.templateRepository.findById(templateId);

      if (!existingTemplate) {
        throw new NotFoundException('Template not found');
      }

      // 2. Check permissions
      await this.checkTemplateAccess(existingTemplate, user);

      // 3. Validate update content
      if (updateDto.channels) {
        await this.validateTemplateContent(updateDto);
      }

      // 4. Create new version
      const newVersion = this.versionService.incrementVersion(
        existingTemplate.metadata.version
      );

      // 5. Update template
      const updatedTemplate = await this.templateRepository.update(templateId, {
        ...updateDto,
        metadata: {
          ...existingTemplate.metadata,
          version: newVersion,
          updatedAt: new Date(),
          updatedBy: user.id,
        },
      });

      // 6. Create version record
      await this.versionService.createVersion({
        templateId,
        version: newVersion,
        changes: updateDto.changeDescription || 'Template update',
        createdBy: user.id,
        content: updatedTemplate.channels,
      });

      // 7. Clear related caches
      await this.cacheService.del(`template:${templateId}:*`);

      return updatedTemplate;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`Template update failed for ${templateId}`, error);
      throw new InternalServerErrorException('Template update failed');
    }
  }

  async testTemplate(
    templateId: string,
    testData: TemplateTestDto,
    user: UserContext
  ): Promise<TemplateTestResult> {
    try {
      // 1. Get template
      const template = await this.getTemplate(templateId, testData.channel);

      // 2. Render with test variables
      const rendered = await this.renderTemplate(template, testData.variables);

      // 3. Validate rendered content
      const validationResults = await this.validateRenderedContent(
        rendered,
        testData.channel
      );

      // 4. Generate preview URLs if applicable
      const previewUrls = await this.generatePreviewUrls(
        rendered,
        testData.channel
      );

      return {
        templateId,
        channel: testData.channel,
        rendered,
        validation: validationResults,
        previewUrls,
        testedAt: new Date(),
        testedBy: user.id,
      };
    } catch (error) {
      this.logger.error(`Template test failed for ${templateId}`, error);
      throw new BadRequestException(`Template test failed: ${error.message}`);
    }
  }

  private async processTemplateContent(
    content: any,
    channel: string
  ): Promise<any> {
    switch (channel) {
      case 'email':
        return this.processEmailContent(content);
      case 'sms':
        return this.processSmsContent(content);
      case 'push':
        return this.processPushContent(content);
      case 'in_app':
        return this.processInAppContent(content);
      case 'webhook':
        return this.processWebhookContent(content);
      default:
        return content;
    }
  }

  private processEmailContent(
    content: EmailTemplateContent
  ): EmailTemplateContent {
    return {
      subject: content.subject,
      html: this.optimizeHtmlContent(content.html),
      text: content.text || this.htmlToText(content.html),
      from: content.from,
      replyTo: content.replyTo,
      attachments: content.attachments,
      headers: content.headers,
      trackOpens: content.trackOpens !== false,
      trackClicks: content.trackClicks !== false,
    };
  }

  private processSmsContent(content: SmsTemplateContent): SmsTemplateContent {
    // Validate SMS length limits
    if (content.text.length > 1600) {
      throw new BadRequestException(
        'SMS content exceeds maximum length of 1600 characters'
      );
    }

    return {
      text: content.text.trim(),
      from: content.from,
      includeUnsubscribe: content.includeUnsubscribe !== false,
    };
  }

  private processPushContent(
    content: PushTemplateContent
  ): PushTemplateContent {
    return {
      title: content.title,
      body: content.body,
      data: content.data || {},
      badge: content.badge,
      sound: content.sound || 'default',
      image: content.image,
      clickAction: content.clickAction,
      priority: content.priority || 'normal',
    };
  }

  private optimizeHtmlContent(html: string): string {
    // Basic HTML optimization
    return html.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
  }

  private htmlToText(html: string): string {
    // Convert HTML to plain text (simplified implementation)
    return html
      .replace(/<style[^>]*>.*?<\/style>/gis, '')
      .replace(/<script[^>]*>.*?<\/script>/gis, '')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private generateTemplateId(): string {
    return `tpl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

## Data Storage Layer

### 1. PostgreSQL Schema for Metadata

```sql
-- Notification Service database schema
CREATE DATABASE notification_service;
USE notification_service;

-- Notifications table
CREATE TABLE notifications (
    id VARCHAR(50) PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    priority VARCHAR(10) NOT NULL DEFAULT 'normal',
    template_id VARCHAR(50) NOT NULL,
    created_by VARCHAR(50) NOT NULL,
    recipients JSONB NOT NULL,
    channels TEXT[] NOT NULL,
    variables JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    scheduled_for TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    sent_at TIMESTAMP,
    completed_at TIMESTAMP,

    INDEX idx_notifications_status (status),
    INDEX idx_notifications_created_by (created_by),
    INDEX idx_notifications_type (type),
    INDEX idx_notifications_scheduled (scheduled_for),
    INDEX idx_notifications_created_at (created_at)
);

-- Templates table
CREATE TABLE templates (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL,
    category VARCHAR(50),
    channels JSONB NOT NULL,
    variables JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    INDEX idx_templates_type (type),
    INDEX idx_templates_category (category),
    INDEX idx_templates_active (is_active),
    INDEX idx_templates_public (is_public)
);

-- User preferences table
CREATE TABLE user_preferences (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    notification_type VARCHAR(50),
    channel VARCHAR(20) NOT NULL,
    enabled BOOLEAN DEFAULT TRUE,
    frequency VARCHAR(20) DEFAULT 'immediate',
    quiet_hours JSONB,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    UNIQUE KEY unique_user_type_channel (user_id, notification_type, channel),
    INDEX idx_preferences_user_id (user_id),
    INDEX idx_preferences_type (notification_type)
);

-- Delivery tracking table
CREATE TABLE delivery_tracking (
    id VARCHAR(50) PRIMARY KEY,
    notification_id VARCHAR(50) NOT NULL,
    recipient_id VARCHAR(50) NOT NULL,
    channel VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL,
    provider VARCHAR(50),
    message_id VARCHAR(100),
    delivered_at TIMESTAMP,
    opened_at TIMESTAMP,
    clicked_at TIMESTAMP,
    bounced_at TIMESTAMP,
    error_message TEXT,
    cost DECIMAL(10,6),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),

    INDEX idx_delivery_notification (notification_id),
    INDEX idx_delivery_recipient (recipient_id),
    INDEX idx_delivery_status (status),
    INDEX idx_delivery_channel (channel),
    INDEX idx_delivery_delivered (delivered_at)
);

-- Campaign tracking table
CREATE TABLE campaigns (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    template_id VARCHAR(50) NOT NULL,
    audience_segments JSONB NOT NULL,
    channels TEXT[] NOT NULL,
    ab_test_config JSONB,
    scheduled_for TIMESTAMP,
    created_by VARCHAR(50) NOT NULL,
    metadata JSONB DEFAULT '{}',
    stats JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    launched_at TIMESTAMP,
    completed_at TIMESTAMP,

    INDEX idx_campaigns_status (status),
    INDEX idx_campaigns_type (type),
    INDEX idx_campaigns_created_by (created_by),
    INDEX idx_campaigns_scheduled (scheduled_for)
);

-- Unsubscribe tracking
CREATE TABLE unsubscribes (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    notification_type VARCHAR(50),
    channel VARCHAR(20),
    reason VARCHAR(100),
    unsubscribed_at TIMESTAMP DEFAULT NOW(),
    metadata JSONB DEFAULT '{}',

    INDEX idx_unsubscribes_user_id (user_id),
    INDEX idx_unsubscribes_email (email),
    INDEX idx_unsubscribes_phone (phone),
    INDEX idx_unsubscribes_type (notification_type)
);
```

### 2. Redis Cache Structure

```typescript
// Redis key patterns for Notification Service
interface NotificationCacheSchema {
  // Template cache
  'template:{templateId}:{channel}:{language}': TemplateContent;

  // User preferences cache
  'preferences:{userId}:{type}': UserPreferences[];

  // Delivery rate limits
  'rate_limit:{userId}:{type}': {
    count: number;
    resetTime: number;
  };

  // Real-time notification status
  'notification_status:{notificationId}': NotificationStatus;

  // Campaign progress tracking
  'campaign:{campaignId}:progress': CampaignProgress;

  // Provider health status
  'provider_health:{provider}:{channel}': {
    healthy: boolean;
    lastCheck: number;
    errorRate: number;
  };

  // Unsubscribe cache for fast lookups
  'unsubscribed:{userId}:{type}:{channel}': boolean;

  // Template compilation cache
  'compiled_template:{templateId}:{hash}': CompiledTemplate;
}
```

This comprehensive architecture document provides the technical foundation for
building a production-ready Notification Service that can handle
enterprise-level multi-channel communication, intelligent delivery optimization,
and comprehensive user engagement features while maintaining high performance,
security, and compliance with communication regulations.

The architecture follows cloud-native principles with:

- **Event-driven processing** for scalability
- **Multi-provider failover** for reliability
- **Intelligent delivery optimization** for engagement
- **Comprehensive template management** for flexibility
- **Advanced analytics and tracking** for insights
- **Full compliance support** for regulations

The next step would be to create the API specification document to complete the
Notification Service documentation.
