# Notification Service API Reference

The Notification Service provides comprehensive multi-channel communication
capabilities for the ImagineCreator platform. Send email, SMS, push
notifications, in-app messages, and webhooks with advanced templating, user
preferences, and real-time analytics.

## Base Configuration

- **Port**: 8096
- **Base URL**: `https://api.imaginecreator.com/notifications/v1`
- **Protocol**: HTTPS with TLS 1.3
- **Authentication**: JWT Bearer tokens
- **Rate Limiting**: 1000 requests per minute per user

## Quick Start

### Send a Simple Notification

```bash
curl -X POST https://api.imaginecreator.com/notifications/v1/notifications/send \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "image_generation_complete",
    "templateId": "tpl_1234567890_abcdef123",
    "recipients": ["user_123"],
    "channels": ["email", "push"],
    "variables": {
      "userName": "John Doe",
      "imageName": "Sunset Landscape",
      "imageUrl": "https://cdn.imaginecreator.com/images/abc123.jpg"
    }
  }'
```

### JavaScript SDK Example

```javascript
import { NotificationClient } from '@imaginecreator/notification-sdk';

const client = new NotificationClient({
  baseUrl: 'https://api.imaginecreator.com/notifications/v1',
  apiKey: 'your_api_key_here',
});

// Send notification
const result = await client.notifications.send({
  type: 'image_generation_complete',
  templateId: 'tpl_1234567890_abcdef123',
  recipients: ['user_123'],
  channels: ['email', 'push'],
  variables: {
    userName: 'John Doe',
    imageName: 'Sunset Landscape',
    imageUrl: 'https://cdn.imaginecreator.com/images/abc123.jpg',
  },
});

console.log('Notification sent:', result.notificationId);
```

## Core Endpoints

### Send Single Notification

Send a notification to specific recipients through multiple channels.

```http
POST /api/v1/notifications/send
```

**Request Body:**

```typescript
{
  type: string;                    // Notification type
  templateId: string;              // Template ID
  recipients: string[];            // User IDs
  channels: string[];              // ['email', 'push', 'sms', 'in_app']
  variables?: object;              // Template variables
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  scheduledFor?: string;           // ISO timestamp
  metadata?: object;               // Custom metadata
}
```

**Response:**

```typescript
{
  notificationId: string;
  status: 'processing' | 'scheduled';
  channels: string[];
  estimatedDelivery: string;
  processingTime: number;
  tracking: {
    url: string;
    webhookUrl?: string;
  };
}
```

### Send Bulk Notification

Send notifications to audience segments with A/B testing support.

```http
POST /api/v1/notifications/send/bulk
```

**Request Body:**

```typescript
{
  templateId: string;
  audienceSegments: Array<{
    name: string;
    filter: {
      subscription?: string;
      lastActive?: string;
      [key: string]: any;
    };
  }>;
  channels: string[];
  variables?: object;
  scheduledFor?: string;
  abTestConfig?: {
    enabled: boolean;
    variants: Array<{
      name: string;
      weight: number;
      templateId: string;
    }>;
  };
}
```

### Get Notification Status

Check the delivery status of a notification across all channels.

```http
GET /api/v1/notifications/{notificationId}/status
```

**Response:**

```typescript
{
  notificationId: string;
  overallStatus: 'pending' | 'delivered' | 'partially_delivered' | 'failed';
  channels: Array<{
    channel: string;
    status: string;
    deliveredAt?: string;
    openedAt?: string;
    clickedAt?: string;
    error?: string;
    provider: string;
    messageId: string;
  }>;
  analytics: {
    totalRecipients: number;
    delivered: number;
    opened: number;
    clicked: number;
    engagement: {
      openRate: number;
      clickRate: number;
      deliveryRate: number;
    }
  }
}
```

### Cancel Notification

Cancel a scheduled notification before delivery.

```http
POST /api/v1/notifications/{notificationId}/cancel
```

## Template Management

### Create Template

Create reusable notification templates for multiple channels.

```http
POST /api/v1/templates
```

**Request Body:**

```typescript
{
  name: string;
  description?: string;
  type: 'transactional' | 'promotional' | 'system' | 'reminder';
  category?: string;
  channels: {
    email?: {
      subject: string;
      html: string;
      text: string;
      from: string;
      trackOpens?: boolean;
      trackClicks?: boolean;
    };
    push?: {
      title: string;
      body: string;
      data?: object;
      sound?: string;
      clickAction?: string;
    };
    sms?: {
      text: string;
      includeUnsubscribe?: boolean;
    };
    in_app?: {
      title: string;
      message: string;
      actionButton?: {
        text: string;
        action: string;
        target: string;
      };
      priority: 'low' | 'normal' | 'high';
    };
  };
  variables: Array<{
    name: string;
    type: 'string' | 'url' | 'number' | 'boolean';
    required: boolean;
    description?: string;
  }>;
  tags?: string[];
  isPublic?: boolean;
}
```

### Test Template

Test a template with sample variables before using it.

```http
POST /api/v1/templates/{templateId}/test
```

**Request Body:**

```typescript
{
  channel: 'email' | 'push' | 'sms' | 'in_app';
  variables: object;
  testRecipient?: string;  // For actual test delivery
}
```

## User Preferences

### Get User Preferences

Retrieve notification preferences for a specific user.

```http
GET /api/v1/preferences/{userId}
```

**Response:**

```typescript
{
  userId: string;
  preferences: Array<{
    notificationType: string;
    channels: {
      [channel: string]: {
        enabled: boolean;
        frequency: 'immediate' | 'daily' | 'weekly' | 'never';
        timeOfDay?: string;
        dayOfWeek?: string;
      };
    };
  }>;
  globalSettings: {
    timezone: string;
    quietHours?: {
      enabled: boolean;
      start: string;
      end: string;
    };
    language: string;
    unsubscribeAll: boolean;
  };
}
```

### Update User Preferences

Update notification preferences for a user.

```http
PUT /api/v1/preferences/{userId}
```

## Campaign Management

### Create Campaign

Create marketing campaigns with A/B testing and advanced targeting.

```http
POST /api/v1/campaigns
```

**Request Body:**

```typescript
{
  name: string;
  type: 'promotional' | 'onboarding' | 'retention' | 're_engagement' | 'announcement';
  templateId: string;
  audienceSegments: Array<{
    name: string;
    filter: object;
    size?: number;
  }>;
  channels: string[];
  scheduledFor?: string;
  abTestConfig?: {
    enabled: boolean;
    duration: string;
    variants: Array<{
      name: string;
      weight: number;
      templateId: string;
      variables?: object;
    }>;
  };
  deliverySettings?: {
    throttleRate: string;
    retryPolicy: {
      maxRetries: number;
      backoffMultiplier: number;
    };
  };
}
```

### Get Campaign Status

Monitor campaign progress and performance metrics.

```http
GET /api/v1/campaigns/{campaignId}/status
```

## Analytics & Reporting

### Get Notification Analytics

Retrieve detailed analytics for notification performance.

```http
GET /api/v1/analytics/notifications
```

**Query Parameters:**

- `startDate` - Start date (ISO format)
- `endDate` - End date (ISO format)
- `groupBy` - Group by 'day', 'week', or 'month'
- `channels` - Filter by channels (comma-separated)

**Response:**

```typescript
{
  period: {
    start: string;
    end: string;
    groupBy: string;
  };
  overview: {
    totalNotifications: number;
    delivered: number;
    opened: number;
    clicked: number;
    bounced: number;
    unsubscribed: number;
    deliveryRate: number;
    openRate: number;
    clickRate: number;
  };
  channelBreakdown: {
    [channel: string]: {
      sent: number;
      delivered: number;
      opened: number;
      clicked: number;
      deliveryRate: number;
      openRate: number;
      clickRate: number;
    };
  };
  dailyMetrics: Array<{
    date: string;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    revenue?: number;
  }>;
  topPerformingTemplates: Array<{
    templateId: string;
    name: string;
    sent: number;
    openRate: number;
    clickRate: number;
  }>;
}
```

### Get Real-time Metrics

Access current system metrics and queue status.

```http
GET /api/v1/analytics/realtime
```

## WebSocket API

### Connection

Connect to WebSocket for real-time updates:

```javascript
const ws = new WebSocket('wss://api.imaginecreator.com/notifications/ws');

// Authenticate
ws.onopen = function () {
  ws.send(
    JSON.stringify({
      type: 'auth',
      token: 'your_jwt_token',
    })
  );
};
```

### Real-time Events

**Notification Status Updates:**

```javascript
// Subscribe to notification updates
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'notification_status',
    notificationId: 'notif_123',
  })
);
```

**Campaign Progress:**

```javascript
// Subscribe to campaign progress
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'campaign_progress',
    campaignId: 'camp_123',
  })
);
```

**Real-time Metrics:**

```javascript
// Subscribe to system metrics (updates every 30 seconds)
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'realtime_metrics',
  })
);
```

## GraphQL API

The service also provides a GraphQL endpoint for advanced queries:

**Endpoint:** `https://api.imaginecreator.com/notifications/v1/graphql`

**Example Query:**

```graphql
query GetNotification($id: ID!) {
  notification(id: $id) {
    id
    type
    status
    analytics {
      totalRecipients
      delivered
      opened
      clicked
      engagement {
        openRate
        clickRate
        deliveryRate
      }
    }
    deliveryStatus {
      channel
      status
      deliveredAt
      openedAt
      clickedAt
    }
  }
}
```

## Error Handling

### Standard HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created
- `202 Accepted` - Request accepted for processing
- `400 Bad Request` - Invalid parameters
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict
- `422 Unprocessable Entity` - Validation errors
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error
- `502 Bad Gateway` - Provider service error
- `503 Service Unavailable` - Service temporarily down

### Error Response Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "recipients",
        "message": "Recipients array cannot be empty"
      }
    ],
    "requestId": "req_1234567890_abc123",
    "timestamp": "2024-12-25T10:00:00Z"
  }
}
```

### Common Error Codes

| Code                    | Description                 | Solution                   |
| ----------------------- | --------------------------- | -------------------------- |
| `AUTHENTICATION_FAILED` | Invalid JWT token           | Refresh or re-authenticate |
| `PERMISSION_DENIED`     | Insufficient permissions    | Check user role            |
| `RATE_LIMIT_EXCEEDED`   | Too many requests           | Implement backoff          |
| `TEMPLATE_NOT_FOUND`    | Template doesn't exist      | Verify template ID         |
| `INVALID_RECIPIENT`     | Recipient validation failed | Check recipient format     |
| `PROVIDER_ERROR`        | External provider failure   | Retry with backoff         |
| `QUOTA_EXCEEDED`        | Account limits reached      | Upgrade plan               |

## Rate Limiting

### Rate Limits by Tier

| Operation           | Free     | Premium    | Enterprise  |
| ------------------- | -------- | ---------- | ----------- |
| Send Notification   | 100/hour | 1,000/hour | 10,000/hour |
| Bulk Operations     | 10/day   | 100/day    | 1,000/day   |
| Template Operations | 50/hour  | 500/hour   | 2,000/hour  |
| Analytics Queries   | 100/hour | 1,000/hour | 5,000/hour  |

### Rate Limit Headers

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 987
X-RateLimit-Reset: 1640434800
X-RateLimit-Window: 60
```

## SDKs & Libraries

### Official SDKs

- **JavaScript/TypeScript**: `@imaginecreator/notification-sdk`
- **Python**: `imaginecreator-notifications`
- **PHP**: `imaginecreator/notifications-php`
- **Ruby**: `imaginecreator-notifications-ruby`

### Installation

```bash
# Node.js
npm install @imaginecreator/notification-sdk

# Python
pip install imaginecreator-notifications

# PHP
composer require imaginecreator/notifications-php

# Ruby
gem install imaginecreator-notifications
```

## Security & Compliance

### Security Features

- **TLS 1.3** encryption for all communications
- **JWT Bearer tokens** for API authentication
- **API key** authentication for server-to-server
- **Request signing** for high-security operations
- **Rate limiting** to prevent abuse

### Data Protection

- **PII masking** in logs and analytics
- **Data retention policies** configurable per organization
- **GDPR compliance** with right to deletion
- **SOC 2 Type II** certified infrastructure
- **End-to-end encryption** for sensitive data

### Provider Support

**Email Providers:**

- SendGrid
- Amazon SES
- Mailgun
- SparkPost

**SMS Providers:**

- Twilio
- MessageBird
- Nexmo/Vonage
- AWS SNS

**Push Notification Providers:**

- Firebase Cloud Messaging (FCM)
- Apple Push Notification Service (APNS)
- Windows Notification Service (WNS)
- Web Push

## Support & Resources

- **Developer Documentation**: https://docs.imaginecreator.com/notifications
- **API Status Page**: https://status.imaginecreator.com
- **Support**: https://support.imaginecreator.com
- **Community**: https://community.imaginecreator.com

---

_This API reference provides comprehensive coverage of the Notification
Service's multi-channel communication capabilities with enterprise-grade
features including A/B testing, real-time analytics, and advanced template
management._
