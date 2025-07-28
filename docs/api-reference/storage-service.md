# Storage Service API Reference

The Storage Service provides scalable file storage, intelligent content
processing, and global content delivery capabilities for the ImagineCreator
platform. Handle file uploads, optimization, similarity search, and multi-tier
storage management.

## Base Configuration

- **Port**: 8097 (updated from 8094 to resolve port conflict)
- **Base URL**: `https://api.imaginecreator.com/storage/v1`
- **Protocol**: HTTPS with TLS 1.3
- **Authentication**: JWT Bearer tokens, API keys, Service-to-Service tokens
- **Rate Limiting**: Varies by operation (see Rate Limits section)

## Quick Start

### Upload a File

```bash
curl -X POST https://api.imaginecreator.com/storage/v1/files/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@image.jpg" \
  -F "fileName=my-awesome-image.jpg" \
  -F "processingOptions[generateThumbnails]=true" \
  -F "processingOptions[optimizeImages]=true"
```

### JavaScript SDK Example

```javascript
import { StorageClient } from '@imaginecreator/storage-sdk';

const client = new StorageClient({
  baseUrl: 'https://api.imaginecreator.com/storage/v1',
  apiKey: 'your_api_key_here',
});

// Upload file with processing
const result = await client.uploadFile({
  file: fileBlob,
  fileName: 'image.jpg',
  options: {
    generateThumbnails: true,
    optimizeImages: true,
    enhanceQuality: true,
  },
  onProgress: progress => {
    console.log(`Upload progress: ${progress.percentage}%`);
  },
});

console.log('File uploaded:', result.fileId);
console.log('CDN URL:', result.cdnUrl);
```

### Python SDK Example

```python
from imaginecreator_storage import StorageClient

client = StorageClient(
    api_key='your_api_key',
    base_url='https://api.imaginecreator.com/storage/v1'
)

# Upload file
with open('image.jpg', 'rb') as file:
    result = client.upload_file(
        file=file,
        file_name='image.jpg',
        options={
            'generate_thumbnails': True,
            'optimize_images': True
        }
    )

print(f"File ID: {result.file_id}")
print(f"CDN URL: {result.cdn_url}")
```

## Core File Operations

### Upload Single File

Upload a file with automatic processing and optimization.

```http
POST /api/v1/files/upload
Content-Type: multipart/form-data
```

**Form Data:**

```typescript
{
  file: File;                      // The file to upload
  fileName?: string;               // Optional custom filename
  description?: string;            // File description
  tags?: string[];                // File tags for organization
  isPublic?: boolean;             // Public visibility (default: false)
  allowDuplicates?: boolean;      // Allow duplicate uploads (default: false)
  processingOptions?: {
    generateThumbnails?: boolean; // Generate thumbnails (default: true)
    optimizeImages?: boolean;     // Optimize images (default: true)
    enhanceQuality?: boolean;     // Enhance image quality (default: false)
    formats?: string[];           // Target formats ['webp', 'jpeg', 'png']
  };
}
```

**Response:**

```typescript
{
  fileId: string;                 // Unique file identifier
  fileName: string;               // Sanitized filename
  originalName: string;           // Original filename
  url: string;                    // Direct access URL
  cdnUrl: string;                // CDN-optimized URL
  thumbnailUrls: {               // Generated thumbnails
    "150_webp": string;
    "300_jpeg": string;
    "600_webp": string;
    // ... more sizes
  };
  metadata: {
    size: number;                // File size in bytes
    mimeType: string;            // MIME type
    hash: string;                // SHA-256 hash
    width?: number;              // Image width (if applicable)
    height?: number;             // Image height (if applicable)
  };
  processingStatus: 'uploaded' | 'processing' | 'completed' | 'failed';
  uploadTime: string;            // ISO timestamp
  processingTime: number;        // Processing time in ms
}
```

### Get File Information

Retrieve detailed metadata for a file.

```http
GET /api/v1/files/{fileId}
```

**Query Parameters:**

- `format` - Response format: `metadata` | `redirect` | `download`
- `size` - Thumbnail size (e.g., "300_webp")
- `quality` - Image quality (1-100)
- `download` - Force download (boolean)

**Response:**

```typescript
{
  fileId: string;
  fileName: string;
  originalName: string;
  description?: string;
  tags: string[];
  mimeType: string;
  size: number;
  hash: string;
  isPublic: boolean;
  urls: {
    original: string;
    cdn: string;
    thumbnails: Record<string, string>;
    optimized: Record<string, string>;  // Different formats
  };
  processingStatus: string;
  imageMetadata?: {
    width: number;
    height: number;
    format: string;
    colorSpace: string;
    hasAlpha: boolean;
    orientation?: number;
  };
  qualityAssessment?: {
    score: number;              // 0-10 quality score
    issues: string[];           // Detected quality issues
    recommendations: string[];  // Enhancement recommendations
  };
  createdAt: string;
  updatedAt: string;
  accessCount: number;
  lastAccessedAt?: string;
}
```

### Update File Metadata

Update file metadata without re-uploading.

```http
PUT /api/v1/files/{fileId}/metadata
```

**Request Body:**

```typescript
{
  fileName?: string;
  description?: string;
  tags?: string[];
  isPublic?: boolean;
}
```

### Delete File

Delete a file with optional permanent deletion.

```http
DELETE /api/v1/files/{fileId}
```

**Query Parameters:**

- `permanent` - Permanent deletion (default: false)

**Response:**

```typescript
{
  fileId: string;
  deleted: boolean;
  permanent: boolean;
  recoverable: boolean;
  recoveryDeadline?: string;  // Recovery deadline for soft deletes
}
```

## Advanced Upload Features

### Multipart Upload (Large Files)

For files larger than 5MB, use multipart upload for better reliability.

#### Initiate Multipart Upload

```http
POST /api/v1/files/upload/multipart/initiate
```

**Request Body:**

```typescript
{
  fileName: string;             // File name
  totalSize: number;            // Total file size in bytes
  mimeType: string;             // MIME type
  partSize?: number;            // Part size (default: 5MB)
  metadata?: {
    description?: string;
    tags?: string[];
    isPublic?: boolean;
  };
}
```

**Response:**

```typescript
{
  uploadId: string;             // Multipart upload ID
  fileId: string;              // Final file ID
  partSize: number;            // Part size in bytes
  totalParts: number;          // Total number of parts
  presignedUrls: {             // Pre-signed URLs for each part
    [partNumber: number]: {
      url: string;
      headers: Record<string, string>;
      expiresAt: string;
    };
  };
  expiresAt: string;           // Upload session expiration
}
```

#### Complete Multipart Upload

```http
POST /api/v1/files/upload/multipart/complete
```

**Request Body:**

```typescript
{
  uploadId: string; // Multipart upload ID
  parts: Array<{
    partNumber: number; // Part number (1-based)
    etag: string; // ETag from upload response
  }>;
}
```

### Batch Operations

#### Batch Upload

Upload multiple files in a single request.

```http
POST /api/v1/files/batch/upload
Content-Type: multipart/form-data
```

**Response:**

```typescript
{
  batchId: string;
  totalFiles: number;
  successful: Array<FileUploadResponse>;
  failed: Array<{
    fileName: string;
    error: string;
  }>;
  processingTime: number;
}
```

#### Batch Delete

Delete multiple files at once.

```http
DELETE /api/v1/files/batch
```

**Request Body:**

```typescript
{
  fileIds: string[];
  permanent?: boolean;
}
```

## Search & Discovery

### Search Files

Advanced file search with filters and facets.

```http
GET /api/v1/files/search
```

**Query Parameters:**

```typescript
{
  query?: string;              // Text search query
  tags?: string[];            // Filter by tags
  mimeTypes?: string[];       // Filter by MIME types
  dateRange?: {
    start: string;            // ISO date
    end: string;              // ISO date
  };
  sizeRange?: {
    min: number;              // Minimum size in bytes
    max: number;              // Maximum size in bytes
  };
  sortBy?: 'name' | 'date' | 'size' | 'relevance';
  sortOrder?: 'asc' | 'desc';
  limit?: number;             // Results per page (max 100)
  offset?: number;            // Pagination offset
  includeMetadata?: boolean;  // Include full metadata
}
```

**Response:**

```typescript
{
  files: Array<{
    fileId: string;
    fileName: string;
    thumbnailUrl: string;
    score: number; // Relevance score (0-1)
    metadata?: FileMetadata; // Full metadata if requested
  }>;
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasNext: boolean;
    hasPrev: boolean;
  }
  facets: {
    // Aggregation data
    mimeTypes: Array<{ value: string; count: number }>;
    tags: Array<{ value: string; count: number }>;
    sizes: Array<{ range: string; count: number }>;
  }
  searchTime: number; // Search time in ms
}
```

### Similar Images Search

Find visually similar images using AI-powered similarity search.

```http
GET /api/v1/files/{fileId}/similar
```

**Query Parameters:**

- `limit` - Number of results (max 50, default: 20)
- `threshold` - Similarity threshold (0.0-1.0, default: 0.7)
- `includePublic` - Include public images (default: false)

**Response:**

```typescript
{
  targetFileId: string;
  similarFiles: Array<{
    fileId: string;
    fileName: string;
    thumbnailUrl: string;
    similarity: number; // Similarity score (0.0-1.0)
    tags: string[];
    matchReason: string; // Why this image is similar
  }>;
  searchTime: number;
}
```

### Search Suggestions

Get search suggestions as users type.

```http
GET /api/v1/files/search/suggestions
```

**Query Parameters:**

- `query` - Partial query string
- `type` - Suggestion type: `tags` | `filenames` | `all`
- `limit` - Number of suggestions (default: 10)

## Organization Features

### Albums & Folders

#### Create Album

```http
POST /api/v1/albums
```

**Request Body:**

```typescript
{
  name: string;
  description?: string;
  isPublic?: boolean;
  parentAlbumId?: string;     // For nested albums
}
```

#### Add Files to Album

```http
POST /api/v1/albums/{albumId}/files
```

**Request Body:**

```typescript
{
  fileIds: string[];
}
```

#### Get Album Contents

```http
GET /api/v1/albums/{albumId}
```

**Response:**

```typescript
{
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  parentAlbum?: Album;
  childAlbums: Album[];
  files: FileConnection;
  fileCount: number;
  totalSize: number;
  createdAt: string;
  updatedAt: string;
  createdBy: User;
}
```

## Analytics & Monitoring

### Storage Analytics

Get comprehensive storage usage analytics.

```http
GET /api/v1/analytics
```

**Query Parameters:**

```typescript
{
  timeRange?: {
    start: string;
    end: string;
  };
  groupBy?: 'day' | 'week' | 'month';
  metrics?: Array<'uploads' | 'downloads' | 'storage_used' | 'bandwidth' | 'costs'>;
}
```

**Response:**

```typescript
{
  summary: {
    totalFiles: number;
    totalStorage: number; // Bytes
    totalBandwidth: number; // Bytes transferred
    totalCost: number; // USD
    averageFileSize: number; // Bytes
    growthRate: number; // Percentage
  }
  timeSeries: Array<{
    timestamp: string;
    uploads: number;
    downloads: number;
    storageUsed: number;
    bandwidthUsed: number;
    cost: number;
  }>;
  breakdown: {
    byFileType: Array<{
      mimeType: string;
      count: number;
      size: number;
      percentage: number;
    }>;
    byTier: Array<{
      tier: 'hot' | 'standard' | 'cold';
      count: number;
      size: number;
      cost: number;
    }>;
    byUser: Array<{
      userId: string;
      userName: string;
      fileCount: number;
      storageUsed: number;
      cost: number;
    }>;
  }
}
```

### File Access Logs

Get access logs for a specific file.

```http
GET /api/v1/files/{fileId}/access-logs
```

**Query Parameters:**

- `limit` - Number of log entries (default: 100)
- `offset` - Pagination offset
- `startDate` - Filter from date
- `endDate` - Filter to date

## Storage Tiers

The Storage Service supports multiple storage tiers for cost optimization:

### Storage Tier Types

- **Hot Tier**: Frequently accessed files, fastest retrieval
- **Standard Tier**: Regular access patterns, balanced cost/performance
- **Cold Tier**: Infrequently accessed files, lowest cost

### Automatic Tier Management

Files are automatically moved between tiers based on access patterns:

- Files accessed daily → Hot tier
- Files accessed weekly → Standard tier
- Files not accessed for 30+ days → Cold tier

### Manual Tier Migration (Admin Only)

```http
POST /api/v1/admin/files/{fileId}/migrate
```

**Request Body:**

```typescript
{
  targetTier: 'hot' | 'standard' | 'cold';
  reason?: string;
}
```

## WebSocket API

### Real-time File Processing Updates

Connect to WebSocket for real-time processing updates:

```javascript
const socket = io('wss://api.imaginecreator.com/storage', {
  auth: { token: 'your-jwt-token' },
  transports: ['websocket'],
});

// Subscribe to file processing updates
socket.emit('subscribe_processing', { fileId: 'file-123' });

socket.on('processing_update', data => {
  console.log('Processing update:', data);
  // {
  //   fileId: 'file-123',
  //   status: 'processing' | 'completed' | 'failed',
  //   progress: 0.75,  // 0.0 to 1.0
  //   stage: 'thumbnail_generation',
  //   result?: {
  //     thumbnailUrls: {...},
  //     optimizedUrls: {...}
  //   }
  // }
});
```

### Upload Progress Tracking

```javascript
// Listen for upload progress
socket.on('upload_progress', data => {
  console.log(`Upload progress: ${data.progress * 100}%`);
  // {
  //   fileId: 'file-123',
  //   bytesUploaded: 1024000,
  //   totalBytes: 2048000,
  //   progress: 0.5,
  //   speed: 102400,  // bytes/second
  //   estimatedCompletion: '2024-12-25T10:05:00Z'
  // }
});

// Listen for upload completion
socket.on('upload_complete', data => {
  console.log('Upload completed:', data.fileId);
});
```

### Real-time Analytics

```javascript
// Subscribe to storage analytics (updates every 5 seconds)
socket.emit('subscribe_analytics', {
  metrics: ['uploads', 'downloads', 'storage_used'],
  interval: 5000,
});

socket.on('analytics_update', data => {
  console.log('Analytics:', data.metrics);
});
```

## GraphQL API

Advanced querying capabilities through GraphQL:

**Endpoint:** `https://api.imaginecreator.com/storage/v1/graphql`

### Example Queries

#### Get File with Full Metadata

```graphql
query GetFile($fileId: ID!) {
  file(id: $fileId) {
    id
    fileName
    originalName
    size
    mimeType
    urls {
      original
      cdn
      thumbnails {
        size
        url
        width
        height
      }
      optimized {
        format
        url
        quality
      }
    }
    imageMetadata {
      width
      height
      format
      colorSpace
      hasAlpha
    }
    qualityAssessment {
      score
      issues
      recommendations
    }
    processingStatus
    createdAt
    accessCount
  }
}
```

#### Search Files with Facets

```graphql
query SearchFiles(
  $query: String!
  $filter: SearchFilter
  $pagination: PaginationInput
) {
  searchFiles(query: $query, filter: $filter, pagination: $pagination) {
    files {
      file {
        id
        fileName
        urls {
          cdn
          thumbnails(sizes: ["300_webp"]) {
            url
          }
        }
      }
      score
      highlights {
        field
        fragments
      }
    }
    facets {
      mimeTypes {
        value
        count
      }
      tags {
        value
        count
      }
      sizes {
        value
        count
      }
    }
    pagination {
      hasNext
      total
    }
    searchTime
  }
}
```

#### Upload File Mutation

```graphql
mutation UploadFile($input: FileUploadInput!) {
  uploadFile(input: $input) {
    file {
      id
      fileName
      urls {
        original
        cdn
      }
      processingStatus
    }
    processingJob {
      id
      status
      estimatedCompletion
    }
  }
}
```

### GraphQL Subscriptions

```graphql
subscription ProcessingUpdates($fileId: ID!) {
  fileProcessingStatus(fileId: $fileId) {
    fileId
    status
    progress
    message
    completedAt
  }
}
```

## Error Handling

### Standard HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created
- `400 Bad Request` - Invalid request parameters
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (duplicate file)
- `413 Payload Too Large` - File size exceeds limit
- `415 Unsupported Media Type` - Unsupported file type
- `422 Unprocessable Entity` - Invalid file content
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error
- `503 Service Unavailable` - Service temporarily unavailable

### Error Response Format

```json
{
  "error": {
    "code": "FILE_TOO_LARGE",
    "message": "File size exceeds the maximum allowed limit",
    "details": {
      "fileSize": 52428800,
      "maxAllowed": 20971520,
      "suggestion": "Use multipart upload for files larger than 20MB"
    },
    "requestId": "req_1234567890_abc123",
    "timestamp": "2024-12-25T10:00:00Z"
  },
  "suggestions": [
    "Compress the image before uploading",
    "Use multipart upload for large files",
    "Consider upgrading to a higher tier"
  ]
}
```

### Common Error Codes

| Code                    | Description             | Solution                   |
| ----------------------- | ----------------------- | -------------------------- |
| `FILE_NOT_FOUND`        | File doesn't exist      | Check file ID              |
| `FILE_TOO_LARGE`        | File exceeds size limit | Use multipart upload       |
| `UNSUPPORTED_FILE_TYPE` | File type not supported | Check supported formats    |
| `MALWARE_DETECTED`      | File contains malware   | File rejected for security |
| `INSUFFICIENT_STORAGE`  | Storage quota exceeded  | Upgrade storage plan       |
| `PROCESSING_FAILED`     | File processing error   | Retry or contact support   |
| `INVALID_TOKEN`         | Authentication failed   | Refresh JWT token          |
| `RATE_LIMIT_EXCEEDED`   | Too many requests       | Implement backoff          |

## Rate Limiting

### Rate Limits by Operation

| Operation           | Free Tier   | Premium     | Enterprise  |
| ------------------- | ----------- | ----------- | ----------- |
| File Upload         | 60/minute   | 300/minute  | 1000/minute |
| File Download       | 1000/minute | 5000/minute | Unlimited   |
| Metadata Operations | 300/minute  | 1500/minute | 5000/minute |
| Search Operations   | 120/minute  | 600/minute  | 2000/minute |
| Admin Operations    | 30/minute   | 150/minute  | 500/minute  |

### Rate Limit Headers

```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 58
X-RateLimit-Reset: 1640995200
X-RateLimit-Burst-Limit: 10
X-RateLimit-Burst-Remaining: 9
```

## Security & Access Control

### Authentication Methods

- **JWT Bearer Tokens**: Standard user authentication
- **API Keys**: Server-to-server communication
- **Service Tokens**: Inter-service communication with service ID

### Content Security

- **Malware Scanning**: All uploads scanned for malware
- **Content Type Validation**: Strict MIME type checking
- **File Size Restrictions**: Per-tier upload limits
- **EXIF Data Sanitization**: Privacy-sensitive metadata removal

### Access Control

- **File-level Permissions**: Owner, collaborator, public access
- **Role-based Access**: Admin, user, guest permissions
- **Temporary Access Tokens**: Time-limited file access
- **IP Whitelisting**: Restrict access by IP address

### Data Protection

- **Encryption at Rest**: AES-256 encryption for stored files
- **Encryption in Transit**: TLS 1.3 for all communications
- **Secure Deletion**: Cryptographic erasure for deleted files
- **Geographic Replication**: Multi-region backup and recovery
- **Compliance**: GDPR, CCPA, HIPAA-ready infrastructure

## SDKs & Libraries

### Official SDKs

- **JavaScript/TypeScript**: `@imaginecreator/storage-sdk`
- **Python**: `imaginecreator-storage`
- **PHP**: `imaginecreator/storage-php`
- **Ruby**: `imaginecreator-storage-ruby`
- **Go**: `github.com/imaginecreator/storage-go`
- **Java**: `com.imaginecreator:storage-java`

### Installation

```bash
# Node.js/TypeScript
npm install @imaginecreator/storage-sdk

# Python
pip install imaginecreator-storage

# PHP
composer require imaginecreator/storage-php

# Ruby
gem install imaginecreator-storage

# Go
go get github.com/imaginecreator/storage-go

# Java
<dependency>
  <groupId>com.imaginecreator</groupId>
  <artifactId>storage-java</artifactId>
  <version>1.0.0</version>
</dependency>
```

### Framework Integrations

- **React/Next.js**: File upload components with progress tracking
- **Vue.js**: Drag-and-drop upload directives
- **Django**: Python integration with form handling
- **Laravel**: PHP package with Eloquent models
- **Rails**: ActiveRecord integration and helpers

## Performance & Optimization

### CDN Integration

- **Global CDN**: 200+ edge locations worldwide
- **Automatic Optimization**: WebP/AVIF conversion for modern browsers
- **Smart Caching**: Intelligent cache invalidation and warming
- **Bandwidth Optimization**: Automatic image resizing and compression

### Best Practices

1. **Use Appropriate Formats**:
   - JPEG for photos
   - PNG for graphics with transparency
   - WebP for modern browsers
   - AVIF for next-generation browsers

2. **Optimize Before Upload**:
   - Resize images to target dimensions
   - Compress files when appropriate
   - Remove unnecessary metadata

3. **Leverage Thumbnails**:
   - Use appropriate thumbnail sizes
   - Implement lazy loading
   - Progressive image loading

4. **Monitor Usage**:
   - Track storage and bandwidth usage
   - Set up quota alerts
   - Implement automatic tier management

## Monitoring & Observability

### Health Checks

```http
GET /api/v1/health
```

**Response:**

```typescript
{
  status: 'healthy' | 'degraded' | 'unhealthy';
  version: string;
  uptime: number; // Seconds
  storage: {
    totalCapacity: number; // Bytes
    usedCapacity: number;
    availableCapacity: number;
    tierUsage: {
      hot: {
        used: number;
        capacity: number;
      }
      standard: {
        used: number;
        capacity: number;
      }
      cold: {
        used: number;
        capacity: number;
      }
    }
  }
  performance: {
    uploadThroughput: number; // MB/s
    downloadThroughput: number;
    averageResponseTime: number; // ms
    errorRate: number; // percentage
  }
  processing: {
    queueSize: number;
    processingRate: number; // files/minute
    failureRate: number; // percentage
  }
}
```

### Metrics Integration

- **Prometheus**: Metrics endpoint at `/metrics`
- **Grafana**: Pre-built dashboards available
- **Custom Metrics**: Track application-specific metrics
- **Alerting**: Set up alerts for storage quotas, error rates, performance

## Support & Resources

- **API Documentation**: https://docs.imaginecreator.com/storage
- **SDK Documentation**: https://docs.imaginecreator.com/sdks/storage
- **Status Page**: https://status.imaginecreator.com
- **Support Portal**: https://support.imaginecreator.com
- **Community Forum**: https://community.imaginecreator.com/storage
- **GitHub Repository**: https://github.com/imaginecreator/storage-examples

---

_The Storage Service provides enterprise-grade file storage with intelligent
processing, multi-tier storage management, AI-powered search capabilities, and
global CDN delivery. Perfect for handling images, documents, and media files at
scale._
