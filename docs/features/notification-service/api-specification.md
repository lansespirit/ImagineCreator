# Notification Service - API Specification

## API Overview

The Notification Service provides comprehensive multi-channel communication
capabilities through RESTful APIs, GraphQL queries, and WebSocket connections.
The service supports email, SMS, push notifications, in-app messaging, and
webhook delivery with advanced templating, user preference management, and
real-time analytics.

**Base URL**: `https://api.imaginecreator.com/notifications/v1`  
**Service Port**: `8096`  
**Protocol**: HTTPS with TLS 1.3  
**Authentication**: JWT Bearer tokens  
**Rate Limiting**: 1000 requests per minute per user

## Core API Endpoints

### 1. Notification Management API

#### Send Single Notification

```http
POST /api/v1/notifications/send
Content-Type: application/json
Authorization: Bearer {jwt_token}

{
  "type": "image_generation_complete",
  "templateId": "tpl_1234567890_abcdef123",
  "recipients": ["user_123", "user_456"],
  "channels": ["email", "push", "in_app"],
  "variables": {
    "userName": "John Doe",
    "imageName": "Sunset Landscape",
    "imageUrl": "https://cdn.imaginecreator.com/images/abc123.jpg",
    "generationTime": "2.3 seconds"
  },
  "priority": "normal",
  "scheduledFor": "2024-12-25T10:00:00Z",
  "metadata": {
    "campaignId": "holiday_2024",
    "source": "web_app"
  }
}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "notificationId": "notif_1234567890_xyz789",
  "status": "processing",
  "channels": ["email", "push", "in_app"],
  "estimatedDelivery": "2024-12-25T10:02:00Z",
  "processingTime": 250,
  "tracking": {
    "url": "https://api.imaginecreator.com/notifications/track/notif_1234567890_xyz789",
    "webhookUrl": "https://your-domain.com/webhooks/notification-status"
  }
}
```

#### Send Bulk Notification

```http
POST /api/v1/notifications/send/bulk
Content-Type: application/json
Authorization: Bearer {jwt_token}

{
  "templateId": "tpl_1234567890_newsletter",
  "audienceSegments": [
    {
      "name": "premium_users",
      "filter": {
        "subscription": "premium",
        "lastActive": "7d"
      }
    },
    {
      "name": "new_users",
      "filter": {
        "registeredAfter": "2024-12-01",
        "onboardingComplete": false
      }
    }
  ],
  "channels": ["email", "push"],
  "variables": {
    "companyName": "ImagineCreator",
    "month": "December",
    "specialOffer": "50% off Premium"
  },
  "scheduledFor": "2024-12-26T09:00:00Z",
  "abTestConfig": {
    "enabled": true,
    "variants": [
      {
        "name": "variant_a",
        "weight": 50,
        "templateId": "tpl_1234567890_newsletter_a"
      },
      {
        "name": "variant_b",
        "weight": 50,
        "templateId": "tpl_1234567890_newsletter_b"
      }
    ]
  }
}
```

**Response:**

```http
HTTP/1.1 202 Accepted
Content-Type: application/json

{
  "batchId": "batch_1234567890_bulk001",
  "status": "queued",
  "estimatedRecipients": 15420,
  "estimatedProcessingTime": "45 minutes",
  "estimatedDeliveryWindow": {
    "start": "2024-12-26T09:00:00Z",
    "end": "2024-12-26T09:45:00Z"
  },
  "trackingUrl": "https://api.imaginecreator.com/campaigns/batch_1234567890_bulk001/status",
  "abTestTracking": {
    "variantA": "https://api.imaginecreator.com/ab-tests/variant_a/metrics",
    "variantB": "https://api.imaginecreator.com/ab-tests/variant_b/metrics"
  }
}
```

#### Get Notification Status

```http
GET /api/v1/notifications/{notificationId}/status
Authorization: Bearer {jwt_token}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "notificationId": "notif_1234567890_xyz789",
  "overallStatus": "partially_delivered",
  "channels": [
    {
      "channel": "email",
      "status": "delivered",
      "deliveredAt": "2024-12-25T10:01:45Z",
      "openedAt": "2024-12-25T10:15:22Z",
      "clickedAt": "2024-12-25T10:16:05Z",
      "provider": "sendgrid",
      "messageId": "sg_abc123def456"
    },
    {
      "channel": "push",
      "status": "delivered",
      "deliveredAt": "2024-12-25T10:01:30Z",
      "openedAt": "2024-12-25T10:05:12Z",
      "provider": "fcm",
      "messageId": "fcm_xyz789abc123"
    },
    {
      "channel": "in_app",
      "status": "failed",
      "error": "User not connected",
      "failureReason": "recipient_offline",
      "retryScheduled": "2024-12-25T11:00:00Z"
    }
  ],
  "createdAt": "2024-12-25T10:00:00Z",
  "sentAt": "2024-12-25T10:01:15Z",
  "analytics": {
    "totalRecipients": 2,
    "delivered": 2,
    "opened": 2,
    "clicked": 1,
    "bounced": 0,
    "unsubscribed": 0,
    "engagement": {
      "openRate": 100.0,
      "clickRate": 50.0,
      "deliveryRate": 100.0
    }
  }
}
```

#### Cancel Notification

```http
POST /api/v1/notifications/{notificationId}/cancel
Authorization: Bearer {jwt_token}

{
  "reason": "Campaign updated",
  "refundRequested": true
}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "notificationId": "notif_1234567890_xyz789",
  "cancelled": true,
  "affectedChannels": ["email", "push"],
  "refundAmount": 0.025,
  "cancelledAt": "2024-12-25T09:45:00Z"
}
```

### 2. Template Management API

#### Create Template

```http
POST /api/v1/templates
Content-Type: application/json
Authorization: Bearer {jwt_token}

{
  "name": "Image Generation Complete",
  "description": "Notification sent when image generation is completed",
  "type": "transactional",
  "category": "generation",
  "channels": {
    "email": {
      "subject": "Your image \"{{imageName}}\" is ready!",
      "html": "<!DOCTYPE html><html><body><h1>Hi {{userName}}!</h1><p>Your image \"{{imageName}}\" has been generated successfully in {{generationTime}}.</p><img src=\"{{imageUrl}}\" alt=\"{{imageName}}\" style=\"max-width: 500px;\"><p><a href=\"{{imageUrl}}\">View Full Image</a></p></body></html>",
      "text": "Hi {{userName}}! Your image \"{{imageName}}\" has been generated successfully in {{generationTime}}. View it at: {{imageUrl}}",
      "from": "notifications@imaginecreator.com",
      "trackOpens": true,
      "trackClicks": true
    },
    "push": {
      "title": "Image Ready!",
      "body": "{{imageName}} generated in {{generationTime}}",
      "data": {
        "imageId": "{{imageId}}",
        "imageUrl": "{{imageUrl}}"
      },
      "sound": "notification",
      "clickAction": "OPEN_IMAGE"
    },
    "sms": {
      "text": "Hi {{userName}}! Your image \"{{imageName}}\" is ready. View: {{shortUrl}}",
      "includeUnsubscribe": true
    },
    "in_app": {
      "title": "Image Generation Complete",
      "message": "{{imageName}} is ready for download",
      "actionButton": {
        "text": "View Image",
        "action": "navigate",
        "target": "/gallery/{{imageId}}"
      },
      "priority": "high"
    }
  },
  "variables": [
    {
      "name": "userName",
      "type": "string",
      "required": true,
      "description": "Name of the user"
    },
    {
      "name": "imageName",
      "type": "string",
      "required": true,
      "description": "Name of the generated image"
    },
    {
      "name": "imageUrl",
      "type": "url",
      "required": true,
      "description": "Full URL to the generated image"
    },
    {
      "name": "generationTime",
      "type": "string",
      "required": false,
      "description": "Time taken to generate the image"
    }
  ],
  "tags": ["generation", "completion", "transactional"],
  "isPublic": false
}
```

**Response:**

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "templateId": "tpl_1234567890_abcdef123",
  "name": "Image Generation Complete",
  "version": "1.0.0",
  "status": "active",
  "channels": ["email", "push", "sms", "in_app"],
  "createdAt": "2024-12-25T08:00:00Z",
  "createdBy": "user_admin_123",
  "validationResults": {
    "email": {
      "valid": true,
      "warnings": []
    },
    "push": {
      "valid": true,
      "warnings": ["Title length is close to limit"]
    },
    "sms": {
      "valid": true,
      "warnings": []
    },
    "in_app": {
      "valid": true,
      "warnings": []
    }
  }
}
```

#### Get Template

```http
GET /api/v1/templates/{templateId}?channel=email&language=en
Authorization: Bearer {jwt_token}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "tpl_1234567890_abcdef123",
  "name": "Image Generation Complete",
  "type": "transactional",
  "content": {
    "subject": "Your image \"{{imageName}}\" is ready!",
    "html": "<!DOCTYPE html><html><body>...</body></html>",
    "text": "Hi {{userName}}! Your image...",
    "from": "notifications@imaginecreator.com",
    "trackOpens": true,
    "trackClicks": true
  },
  "variables": [
    {
      "name": "userName",
      "type": "string",
      "required": true,
      "description": "Name of the user"
    }
  ],
  "metadata": {
    "version": "1.0.0",
    "createdBy": "user_admin_123",
    "createdAt": "2024-12-25T08:00:00Z",
    "tags": ["generation", "completion", "transactional"]
  }
}
```

#### Test Template

```http
POST /api/v1/templates/{templateId}/test
Content-Type: application/json
Authorization: Bearer {jwt_token}

{
  "channel": "email",
  "variables": {
    "userName": "John Doe",
    "imageName": "Test Landscape",
    "imageUrl": "https://cdn.imaginecreator.com/test/sample.jpg",
    "generationTime": "1.5 seconds"
  },
  "testRecipient": "test@example.com"
}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "templateId": "tpl_1234567890_abcdef123",
  "channel": "email",
  "rendered": {
    "subject": "Your image \"Test Landscape\" is ready!",
    "html": "<!DOCTYPE html><html><body><h1>Hi John Doe!</h1><p>Your image \"Test Landscape\" has been generated successfully in 1.5 seconds.</p>...",
    "text": "Hi John Doe! Your image \"Test Landscape\" has been generated successfully in 1.5 seconds. View it at: https://cdn.imaginecreator.com/test/sample.jpg"
  },
  "validation": {
    "valid": true,
    "warnings": [],
    "subjectLength": 35,
    "htmlSize": "2.1 KB",
    "textSize": "156 characters"
  },
  "previewUrls": {
    "html": "https://api.imaginecreator.com/templates/preview/html/temp_abc123",
    "text": "https://api.imaginecreator.com/templates/preview/text/temp_abc123"
  },
  "testDelivery": {
    "sent": true,
    "messageId": "test_msg_abc123",
    "deliveredAt": "2024-12-25T09:30:15Z"
  },
  "testedAt": "2024-12-25T09:30:00Z",
  "testedBy": "user_admin_123"
}
```

### 3. User Preferences API

#### Get User Preferences

```http
GET /api/v1/preferences/{userId}
Authorization: Bearer {jwt_token}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "userId": "user_123",
  "preferences": [
    {
      "notificationType": "image_generation_complete",
      "channels": {
        "email": {
          "enabled": true,
          "frequency": "immediate"
        },
        "push": {
          "enabled": true,
          "frequency": "immediate"
        },
        "sms": {
          "enabled": false,
          "frequency": "never"
        },
        "in_app": {
          "enabled": true,
          "frequency": "immediate"
        }
      }
    },
    {
      "notificationType": "weekly_summary",
      "channels": {
        "email": {
          "enabled": true,
          "frequency": "weekly",
          "dayOfWeek": "monday",
          "timeOfDay": "09:00"
        },
        "push": {
          "enabled": false,
          "frequency": "never"
        }
      }
    }
  ],
  "globalSettings": {
    "timezone": "America/New_York",
    "quietHours": {
      "enabled": true,
      "start": "22:00",
      "end": "08:00"
    },
    "language": "en",
    "unsubscribeAll": false
  },
  "updatedAt": "2024-12-20T14:30:00Z"
}
```

#### Update User Preferences

```http
PUT /api/v1/preferences/{userId}
Content-Type: application/json
Authorization: Bearer {jwt_token}

{
  "preferences": [
    {
      "notificationType": "image_generation_complete",
      "channels": {
        "email": {
          "enabled": true,
          "frequency": "immediate"
        },
        "push": {
          "enabled": false,
          "frequency": "never"
        },
        "in_app": {
          "enabled": true,
          "frequency": "immediate"
        }
      }
    }
  ],
  "globalSettings": {
    "timezone": "Europe/London",
    "quietHours": {
      "enabled": true,
      "start": "23:00",
      "end": "07:00"
    }
  }
}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "userId": "user_123",
  "updated": true,
  "changes": [
    "Push notifications disabled for image_generation_complete",
    "Timezone changed to Europe/London",
    "Quiet hours updated"
  ],
  "updatedAt": "2024-12-25T10:00:00Z"
}
```

### 4. Campaign Management API

#### Create Campaign

```http
POST /api/v1/campaigns
Content-Type: application/json
Authorization: Bearer {jwt_token}

{
  "name": "Holiday Special 2024",
  "type": "promotional",
  "templateId": "tpl_1234567890_holiday",
  "audienceSegments": [
    {
      "name": "active_users",
      "filter": {
        "lastActive": "30d",
        "subscription": ["free", "premium"],
        "generationsCount": ">= 5"
      },
      "size": 12500
    }
  ],
  "channels": ["email", "push"],
  "scheduledFor": "2024-12-26T10:00:00Z",
  "abTestConfig": {
    "enabled": true,
    "duration": "24h",
    "variants": [
      {
        "name": "discount_25",
        "weight": 33,
        "templateId": "tpl_1234567890_holiday_25",
        "variables": {
          "discountPercent": "25%",
          "urgency": "Limited time"
        }
      },
      {
        "name": "discount_50",
        "weight": 33,
        "templateId": "tpl_1234567890_holiday_50",
        "variables": {
          "discountPercent": "50%",
          "urgency": "Exclusive offer"
        }
      },
      {
        "name": "free_credits",
        "weight": 34,
        "templateId": "tpl_1234567890_holiday_credits",
        "variables": {
          "creditsAmount": "100",
          "urgency": "Holiday bonus"
        }
      }
    ]
  },
  "deliverySettings": {
    "throttleRate": "1000/minute",
    "retryPolicy": {
      "maxRetries": 3,
      "backoffMultiplier": 2
    }
  }
}
```

**Response:**

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "campaignId": "camp_1234567890_holiday",
  "name": "Holiday Special 2024",
  "status": "scheduled",
  "estimatedRecipients": 12500,
  "scheduledFor": "2024-12-26T10:00:00Z",
  "estimatedDuration": "12.5 minutes",
  "abTest": {
    "enabled": true,
    "variants": [
      {
        "name": "discount_25",
        "estimatedRecipients": 4125
      },
      {
        "name": "discount_50",
        "estimatedRecipients": 4125
      },
      {
        "name": "free_credits",
        "estimatedRecipients": 4250
      }
    ]
  },
  "tracking": {
    "dashboardUrl": "https://dashboard.imaginecreator.com/campaigns/camp_1234567890_holiday",
    "webhookUrl": "https://your-domain.com/webhooks/campaign-status"
  },
  "createdAt": "2024-12-25T15:00:00Z"
}
```

#### Get Campaign Status

```http
GET /api/v1/campaigns/{campaignId}/status
Authorization: Bearer {jwt_token}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "campaignId": "camp_1234567890_holiday",
  "status": "completed",
  "progress": {
    "totalRecipients": 12500,
    "processed": 12500,
    "delivered": 12385,
    "failed": 115,
    "percentComplete": 100
  },
  "channelBreakdown": {
    "email": {
      "sent": 12500,
      "delivered": 12420,
      "bounced": 80,
      "opened": 8947,
      "clicked": 2684
    },
    "push": {
      "sent": 9850,
      "delivered": 9765,
      "failed": 85,
      "opened": 4882,
      "clicked": 1465
    }
  },
  "abTestResults": {
    "duration": "24h",
    "variants": [
      {
        "name": "discount_25",
        "recipients": 4125,
        "delivered": 4089,
        "opened": 2945,
        "clicked": 736,
        "conversions": 147,
        "conversionRate": 3.58,
        "revenue": 14700
      },
      {
        "name": "discount_50",
        "recipients": 4125,
        "delivered": 4098,
        "opened": 3194,
        "clicked": 1279,
        "conversions": 512,
        "conversionRate": 12.49,
        "revenue": 25600
      },
      {
        "name": "free_credits",
        "recipients": 4250,
        "delivered": 4198,
        "opened": 3108,
        "clicked": 934,
        "conversions": 280,
        "conversionRate": 6.67,
        "revenue": 8400
      }
    ],
    "winner": {
      "variant": "discount_50",
      "confidence": 95.8,
      "reason": "Highest conversion rate and revenue"
    }
  },
  "timeline": {
    "created": "2024-12-25T15:00:00Z",
    "scheduled": "2024-12-26T10:00:00Z",
    "started": "2024-12-26T10:00:15Z",
    "completed": "2024-12-26T10:12:30Z"
  }
}
```

### 5. Analytics and Reporting API

#### Get Notification Analytics

```http
GET /api/v1/analytics/notifications?startDate=2024-12-01&endDate=2024-12-31&groupBy=day&channels=email,push
Authorization: Bearer {jwt_token}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "period": {
    "start": "2024-12-01T00:00:00Z",
    "end": "2024-12-31T23:59:59Z",
    "groupBy": "day"
  },
  "overview": {
    "totalNotifications": 145623,
    "delivered": 142847,
    "opened": 98456,
    "clicked": 23789,
    "bounced": 2776,
    "unsubscribed": 324,
    "deliveryRate": 98.09,
    "openRate": 68.93,
    "clickRate": 16.63
  },
  "channelBreakdown": {
    "email": {
      "sent": 89654,
      "delivered": 87123,
      "opened": 62456,
      "clicked": 18934,
      "bounced": 2531,
      "deliveryRate": 97.18,
      "openRate": 71.69,
      "clickRate": 21.73
    },
    "push": {
      "sent": 55969,
      "delivered": 55724,
      "opened": 36000,
      "clicked": 4855,
      "failed": 245,
      "deliveryRate": 99.56,
      "openRate": 64.60,
      "clickRate": 8.68
    }
  },
  "dailyMetrics": [
    {
      "date": "2024-12-01",
      "sent": 4567,
      "delivered": 4489,
      "opened": 3123,
      "clicked": 756,
      "revenue": 2340.50
    },
    {
      "date": "2024-12-02",
      "sent": 4789,
      "delivered": 4701,
      "opened": 3298,
      "clicked": 823,
      "revenue": 2567.80
    }
  ],
  "topPerformingTemplates": [
    {
      "templateId": "tpl_generation_complete",
      "name": "Image Generation Complete",
      "sent": 45623,
      "openRate": 89.2,
      "clickRate": 34.5
    },
    {
      "templateId": "tpl_weekly_summary",
      "name": "Weekly Summary",
      "sent": 23456,
      "openRate": 67.8,
      "clickRate": 12.3
    }
  ]
}
```

#### Get Real-time Metrics

```http
GET /api/v1/analytics/realtime
Authorization: Bearer {jwt_token}
```

**Response:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "timestamp": "2024-12-25T10:30:00Z",
  "current": {
    "notificationsInQueue": 1245,
    "processingRate": "850/minute",
    "deliveryRate": "820/minute",
    "errorRate": 2.3,
    "averageProcessingTime": "1.2s"
  },
  "last24Hours": {
    "sent": 125643,
    "delivered": 123456,
    "opened": 87234,
    "clicked": 21567
  },
  "providerHealth": {
    "email": {
      "sendgrid": {
        "status": "healthy",
        "deliveryRate": 99.2,
        "latency": "250ms"
      },
      "ses": {
        "status": "healthy",
        "deliveryRate": 98.8,
        "latency": "180ms"
      }
    },
    "push": {
      "fcm": {
        "status": "healthy",
        "deliveryRate": 99.8,
        "latency": "95ms"
      },
      "apns": {
        "status": "degraded",
        "deliveryRate": 94.2,
        "latency": "450ms"
      }
    },
    "sms": {
      "twilio": {
        "status": "healthy",
        "deliveryRate": 98.5,
        "latency": "1.2s"
      }
    }
  }
}
```

## GraphQL API

### Schema Definition

```graphql
type Query {
  # Notification queries
  notification(id: ID!): Notification
  notifications(
    filter: NotificationFilter
    pagination: PaginationInput
    sort: NotificationSort
  ): NotificationConnection!

  # Template queries
  template(id: ID!): Template
  templates(
    filter: TemplateFilter
    pagination: PaginationInput
  ): TemplateConnection!

  # User preference queries
  userPreferences(userId: ID!): UserPreferences

  # Campaign queries
  campaign(id: ID!): Campaign
  campaigns(
    filter: CampaignFilter
    pagination: PaginationInput
  ): CampaignConnection!

  # Analytics queries
  notificationAnalytics(
    filter: AnalyticsFilter
    groupBy: GroupByOption
  ): NotificationAnalytics!

  realTimeMetrics: RealTimeMetrics!
}

type Mutation {
  # Notification mutations
  sendNotification(input: SendNotificationInput!): SendNotificationResult!
  sendBulkNotification(input: BulkNotificationInput!): BulkNotificationResult!
  cancelNotification(id: ID!, reason: String): CancelNotificationResult!

  # Template mutations
  createTemplate(input: CreateTemplateInput!): Template!
  updateTemplate(id: ID!, input: UpdateTemplateInput!): Template!
  deleteTemplate(id: ID!): DeleteResult!
  testTemplate(id: ID!, input: TestTemplateInput!): TemplateTestResult!

  # Preference mutations
  updateUserPreferences(
    userId: ID!
    input: UpdatePreferencesInput!
  ): UserPreferences!

  # Campaign mutations
  createCampaign(input: CreateCampaignInput!): Campaign!
  updateCampaign(id: ID!, input: UpdateCampaignInput!): Campaign!
  pauseCampaign(id: ID!): Campaign!
  resumeCampaign(id: ID!): Campaign!
  cancelCampaign(id: ID!, reason: String): Campaign!
}

type Subscription {
  # Real-time notification status updates
  notificationStatusUpdated(notificationId: ID!): NotificationStatusUpdate!

  # Campaign progress updates
  campaignProgressUpdated(campaignId: ID!): CampaignProgress!

  # Real-time metrics
  realTimeMetricsUpdated: RealTimeMetrics!

  # Template test results
  templateTestCompleted(testId: ID!): TemplateTestResult!
}

# Core Types
type Notification {
  id: ID!
  type: String!
  status: NotificationStatus!
  priority: Priority!
  templateId: ID!
  template: Template
  recipients: [ID!]!
  channels: [Channel!]!
  variables: JSON
  metadata: JSON
  scheduledFor: DateTime
  createdAt: DateTime!
  sentAt: DateTime
  completedAt: DateTime
  analytics: NotificationAnalytics
  deliveryStatus: [ChannelDeliveryStatus!]!
}

type Template {
  id: ID!
  name: String!
  description: String
  type: TemplateType!
  category: String
  channels: JSON!
  variables: [TemplateVariable!]!
  metadata: TemplateMetadata!
  isActive: Boolean!
  isPublic: Boolean!
  createdAt: DateTime!
  updatedAt: DateTime!
  versions: [TemplateVersion!]!
}

type Campaign {
  id: ID!
  name: String!
  type: CampaignType!
  status: CampaignStatus!
  templateId: ID!
  template: Template
  audienceSegments: [AudienceSegment!]!
  channels: [Channel!]!
  scheduledFor: DateTime
  abTestConfig: ABTestConfig
  progress: CampaignProgress!
  analytics: CampaignAnalytics!
  createdAt: DateTime!
  launchedAt: DateTime
  completedAt: DateTime
}

type UserPreferences {
  userId: ID!
  preferences: [NotificationPreference!]!
  globalSettings: GlobalPreferences!
  updatedAt: DateTime!
}

# Input Types
input SendNotificationInput {
  type: String!
  templateId: ID!
  recipients: [ID!]!
  channels: [Channel!]!
  variables: JSON
  priority: Priority = NORMAL
  scheduledFor: DateTime
  metadata: JSON
}

input BulkNotificationInput {
  templateId: ID!
  audienceSegments: [AudienceSegmentInput!]!
  channels: [Channel!]!
  variables: JSON
  scheduledFor: DateTime
  abTestConfig: ABTestConfigInput
  deliverySettings: DeliverySettingsInput
}

input CreateTemplateInput {
  name: String!
  description: String
  type: TemplateType!
  category: String
  channels: JSON!
  variables: [TemplateVariableInput!]!
  tags: [String!]
  isPublic: Boolean = false
}

# Enums
enum NotificationStatus {
  PENDING
  SCHEDULED
  PROCESSING
  DELIVERED
  PARTIALLY_DELIVERED
  FAILED
  CANCELLED
}

enum Channel {
  EMAIL
  SMS
  PUSH
  IN_APP
  WEBHOOK
}

enum Priority {
  LOW
  NORMAL
  HIGH
  URGENT
}

enum TemplateType {
  TRANSACTIONAL
  PROMOTIONAL
  SYSTEM
  REMINDER
}

enum CampaignType {
  PROMOTIONAL
  ONBOARDING
  RETENTION
  RE_ENGAGEMENT
  ANNOUNCEMENT
}

enum CampaignStatus {
  DRAFT
  SCHEDULED
  RUNNING
  PAUSED
  COMPLETED
  CANCELLED
}

# Scalar Types
scalar DateTime
scalar JSON
```

### Example GraphQL Queries

#### Get Notification with Full Details

```graphql
query GetNotification($id: ID!) {
  notification(id: $id) {
    id
    type
    status
    priority
    template {
      id
      name
      type
    }
    recipients
    channels
    variables
    scheduledFor
    createdAt
    sentAt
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
      error
      provider
      messageId
    }
  }
}
```

#### Send Notification

```graphql
mutation SendNotification($input: SendNotificationInput!) {
  sendNotification(input: $input) {
    notificationId
    status
    channels
    estimatedDelivery
    processingTime
    tracking {
      url
      webhookUrl
    }
  }
}
```

#### Get User Preferences

```graphql
query GetUserPreferences($userId: ID!) {
  userPreferences(userId: $userId) {
    userId
    preferences {
      notificationType
      channels {
        channel
        enabled
        frequency
      }
    }
    globalSettings {
      timezone
      quietHours {
        enabled
        start
        end
      }
      language
      unsubscribeAll
    }
    updatedAt
  }
}
```

## WebSocket API

### Connection and Authentication

```javascript
// WebSocket connection
const ws = new WebSocket('wss://api.imaginecreator.com/notifications/ws');

// Authentication
ws.onopen = function () {
  ws.send(
    JSON.stringify({
      type: 'auth',
      token: 'your_jwt_token_here',
    })
  );
};

// Handle authentication response
ws.onmessage = function (event) {
  const message = JSON.parse(event.data);

  if (message.type === 'auth_success') {
    console.log('WebSocket authenticated successfully');

    // Subscribe to notification updates
    ws.send(
      JSON.stringify({
        type: 'subscribe',
        channel: 'notification_updates',
        filter: {
          userId: 'user_123',
        },
      })
    );
  }
};
```

### Real-time Notification Updates

```javascript
// Subscribe to specific notification updates
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'notification_status',
    notificationId: 'notif_1234567890_xyz789',
  })
);

// Handle notification status updates
ws.onmessage = function (event) {
  const message = JSON.parse(event.data);

  if (message.type === 'notification_status_update') {
    console.log('Notification update:', message.data);
    // {
    //   notificationId: 'notif_1234567890_xyz789',
    //   channel: 'email',
    //   status: 'delivered',
    //   deliveredAt: '2024-12-25T10:01:45Z',
    //   recipient: 'user_456'
    // }
  }
};
```

### Campaign Progress Updates

```javascript
// Subscribe to campaign progress
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'campaign_progress',
    campaignId: 'camp_1234567890_holiday',
  })
);

// Handle campaign progress updates
ws.onmessage = function (event) {
  const message = JSON.parse(event.data);

  if (message.type === 'campaign_progress_update') {
    console.log('Campaign progress:', message.data);
    // {
    //   campaignId: 'camp_1234567890_holiday',
    //   progress: {
    //     totalRecipients: 12500,
    //     processed: 8750,
    //     delivered: 8690,
    //     failed: 60,
    //     percentComplete: 70
    //   },
    //   estimatedCompletion: '2024-12-26T10:08:30Z'
    // }
  }
};
```

### Real-time Analytics

```javascript
// Subscribe to real-time metrics
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'realtime_metrics',
  })
);

// Handle metrics updates (sent every 30 seconds)
ws.onmessage = function (event) {
  const message = JSON.parse(event.data);

  if (message.type === 'metrics_update') {
    console.log('Real-time metrics:', message.data);
    // {
    //   timestamp: '2024-12-25T10:30:00Z',
    //   notificationsInQueue: 1245,
    //   processingRate: '850/minute',
    //   deliveryRate: '820/minute',
    //   errorRate: 2.3
    // }
  }
};
```

## Client SDKs

### TypeScript/JavaScript SDK

```typescript
import { NotificationClient } from '@imaginecreator/notification-sdk';

// Initialize client
const client = new NotificationClient({
  baseUrl: 'https://api.imaginecreator.com/notifications/v1',
  apiKey: 'your_api_key_here',
  timeout: 30000,
});

// Send notification
const result = await client.notifications.send({
  type: 'image_generation_complete',
  templateId: 'tpl_1234567890_abcdef123',
  recipients: ['user_123', 'user_456'],
  channels: ['email', 'push'],
  variables: {
    userName: 'John Doe',
    imageName: 'Sunset Landscape',
    imageUrl: 'https://cdn.imaginecreator.com/images/abc123.jpg',
  },
  priority: 'normal',
});

console.log('Notification sent:', result.notificationId);

// Get notification status
const status = await client.notifications.getStatus(result.notificationId);
console.log('Status:', status.overallStatus);

// Subscribe to real-time updates
client.websocket.connect();
client.websocket.subscribe(
  'notification_updates',
  {
    userId: 'user_123',
  },
  update => {
    console.log('Notification update:', update);
  }
);

// Create template
const template = await client.templates.create({
  name: 'Welcome Email',
  type: 'transactional',
  channels: {
    email: {
      subject: 'Welcome to {{companyName}}!',
      html: '<h1>Welcome {{userName}}!</h1>',
      from: 'welcome@imaginecreator.com',
    },
  },
  variables: [
    { name: 'userName', type: 'string', required: true },
    { name: 'companyName', type: 'string', required: true },
  ],
});

// Test template
const testResult = await client.templates.test(template.templateId, {
  channel: 'email',
  variables: {
    userName: 'Test User',
    companyName: 'ImagineCreator',
  },
  testRecipient: 'test@example.com',
});

console.log('Template test result:', testResult.validation);
```

### Python SDK

```python
from imaginecreator_notifications import NotificationClient

# Initialize client
client = NotificationClient(
    base_url='https://api.imaginecreator.com/notifications/v1',
    api_key='your_api_key_here',
    timeout=30
)

# Send notification
result = client.notifications.send({
    'type': 'image_generation_complete',
    'templateId': 'tpl_1234567890_abcdef123',
    'recipients': ['user_123', 'user_456'],
    'channels': ['email', 'push'],
    'variables': {
        'userName': 'John Doe',
        'imageName': 'Sunset Landscape',
        'imageUrl': 'https://cdn.imaginecreator.com/images/abc123.jpg'
    },
    'priority': 'normal'
})

print(f"Notification sent: {result['notificationId']}")

# Get notification status
status = client.notifications.get_status(result['notificationId'])
print(f"Status: {status['overallStatus']}")

# Create bulk campaign
campaign = client.campaigns.create({
    'name': 'Holiday Special 2024',
    'type': 'promotional',
    'templateId': 'tpl_1234567890_holiday',
    'audienceSegments': [{
        'name': 'active_users',
        'filter': {
            'lastActive': '30d',
            'subscription': ['free', 'premium']
        }
    }],
    'channels': ['email', 'push'],
    'scheduledFor': '2024-12-26T10:00:00Z'
})

print(f"Campaign created: {campaign['campaignId']}")

# Get analytics
analytics = client.analytics.get_notification_metrics(
    start_date='2024-12-01',
    end_date='2024-12-31',
    group_by='day'
)

print(f"Total notifications: {analytics['overview']['totalNotifications']}")
print(f"Delivery rate: {analytics['overview']['deliveryRate']}%")
```

### cURL Examples

#### Send Notification

```bash
curl -X POST https://api.imaginecreator.com/notifications/v1/notifications/send \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_jwt_token" \
  -d '{
    "type": "image_generation_complete",
    "templateId": "tpl_1234567890_abcdef123",
    "recipients": ["user_123"],
    "channels": ["email", "push"],
    "variables": {
      "userName": "John Doe",
      "imageName": "Sunset Landscape",
      "imageUrl": "https://cdn.imaginecreator.com/images/abc123.jpg"
    },
    "priority": "normal"
  }'
```

#### Get Notification Status

```bash
curl -X GET https://api.imaginecreator.com/notifications/v1/notifications/notif_1234567890_xyz789/status \
  -H "Authorization: Bearer your_jwt_token"
```

#### Create Template

```bash
curl -X POST https://api.imaginecreator.com/notifications/v1/templates \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_jwt_token" \
  -d '{
    "name": "Image Generation Complete",
    "type": "transactional",
    "channels": {
      "email": {
        "subject": "Your image \"{{imageName}}\" is ready!",
        "html": "<h1>Hi {{userName}}!</h1><p>Your image is ready.</p>",
        "from": "notifications@imaginecreator.com"
      }
    },
    "variables": [
      {"name": "userName", "type": "string", "required": true},
      {"name": "imageName", "type": "string", "required": true}
    ]
  }'
```

## Error Handling

### HTTP Status Codes

| Status Code | Description           | Example Response                  |
| ----------- | --------------------- | --------------------------------- |
| 200         | Success               | Request completed successfully    |
| 201         | Created               | Resource created successfully     |
| 202         | Accepted              | Request accepted for processing   |
| 400         | Bad Request           | Invalid request parameters        |
| 401         | Unauthorized          | Invalid or missing authentication |
| 403         | Forbidden             | Insufficient permissions          |
| 404         | Not Found             | Resource not found                |
| 409         | Conflict              | Resource already exists           |
| 422         | Unprocessable Entity  | Validation errors                 |
| 429         | Too Many Requests     | Rate limit exceeded               |
| 500         | Internal Server Error | Server error                      |
| 502         | Bad Gateway           | External service error            |
| 503         | Service Unavailable   | Service temporarily unavailable   |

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
      },
      {
        "field": "templateId",
        "message": "Template not found or access denied"
      }
    ],
    "requestId": "req_1234567890_abc123",
    "timestamp": "2024-12-25T10:00:00Z"
  }
}
```

### Common Error Codes

| Error Code              | Description                 | Resolution                       |
| ----------------------- | --------------------------- | -------------------------------- |
| `AUTHENTICATION_FAILED` | Invalid JWT token           | Refresh token or re-authenticate |
| `PERMISSION_DENIED`     | Insufficient permissions    | Check user role and permissions  |
| `RATE_LIMIT_EXCEEDED`   | Too many requests           | Implement exponential backoff    |
| `TEMPLATE_NOT_FOUND`    | Template doesn't exist      | Verify template ID               |
| `INVALID_RECIPIENT`     | Recipient validation failed | Check recipient format           |
| `PROVIDER_ERROR`        | External provider failure   | Retry with backoff               |
| `QUOTA_EXCEEDED`        | Account limits reached      | Upgrade plan or reduce usage     |
| `VALIDATION_ERROR`      | Request validation failed   | Fix request parameters           |

## Rate Limiting

### Rate Limit Headers

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 987
X-RateLimit-Reset: 1640434800
X-RateLimit-Window: 60
```

### Rate Limit Tiers

| Endpoint Category   | Free Tier | Premium Tier | Enterprise |
| ------------------- | --------- | ------------ | ---------- |
| Send Notification   | 100/hour  | 1000/hour    | 10000/hour |
| Bulk Operations     | 10/day    | 100/day      | 1000/day   |
| Template Operations | 50/hour   | 500/hour     | 2000/hour  |
| Analytics Queries   | 100/hour  | 1000/hour    | 5000/hour  |

## Security

### Authentication Requirements

- **JWT Bearer tokens** required for all API endpoints
- **API keys** for server-to-server communication
- **OAuth 2.0** support for third-party integrations
- **Rate limiting** to prevent abuse
- **Request signing** for high-security operations

### Data Protection

- **TLS 1.3** encryption for all communications
- **PII masking** in logs and analytics
- **Data retention policies** configurable per organization
- **GDPR compliance** with right to deletion
- **SOC 2 Type II** certified infrastructure

This comprehensive API specification provides complete coverage of the
Notification Service's capabilities, including RESTful APIs, GraphQL queries,
WebSocket connections, and client SDKs. The specification supports
enterprise-level multi-channel communication with advanced features like A/B
testing, real-time analytics, and comprehensive template management.
