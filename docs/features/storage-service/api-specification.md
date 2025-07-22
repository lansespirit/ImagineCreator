# Storage Service - API Specification

## Overview

This document provides comprehensive API specifications for the Storage Service, including RESTful endpoints, GraphQL schemas, WebSocket APIs, and client SDK examples. The Storage Service provides scalable file storage, intelligent content processing, and global content delivery capabilities.

## Base Configuration

- **Service Port**: 8094
- **Base URL**: `https://api.imaginecreator.com/storage/v1`
- **Protocol**: HTTPS only
- **Content Types**: `application/json`, `multipart/form-data`, `application/octet-stream`

## Authentication

### JWT Token Authentication
```http
Authorization: Bearer <jwt_token>
```

### API Key Authentication
```http
X-API-Key: <api_key>
```

### Service-to-Service Authentication
```http
X-Service-Token: <service_token>
X-Service-ID: <service_id>
```

## RESTful API Endpoints

### 1. File Management Endpoints

#### Upload Single File

```http
POST /api/v1/storage/files/upload
Content-Type: multipart/form-data
Authorization: Bearer <token>
```

**Request Body:**
```typescript
interface FileUploadRequest {
  file: File;                    // The file to upload
  fileName?: string;             // Optional custom filename
  description?: string;          // File description
  tags?: string[];              // File tags for organization
  isPublic?: boolean;           // Public visibility flag
  allowDuplicates?: boolean;    // Allow duplicate uploads
  processingOptions?: {
    generateThumbnails?: boolean;
    optimizeImages?: boolean;
    enhanceQuality?: boolean;
    formats?: string[];         // Target formats
  };
}
```

**Response:**
```typescript
interface FileUploadResponse {
  fileId: string;               // Unique file identifier
  fileName: string;             // Sanitized filename
  originalName: string;         // Original filename
  url: string;                  // Direct access URL
  cdnUrl: string;              // CDN-optimized URL
  thumbnailUrls: {             // Generated thumbnails
    [size: string]: string;    // Format: "150_webp", "300_jpeg", etc.
  };
  metadata: {
    size: number;              // File size in bytes
    mimeType: string;          // MIME type
    hash: string;              // SHA-256 hash
    width?: number;            // Image width
    height?: number;           // Image height
  };
  processingStatus: 'uploaded' | 'processing' | 'completed' | 'failed';
  uploadTime: string;          // ISO timestamp
  processingTime: number;      // Processing time in ms
}
```

**Example:**
```bash
curl -X POST https://api.imaginecreator.com/storage/v1/api/v1/storage/files/upload \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -F "file=@/path/to/image.jpg" \
  -F "fileName=my-awesome-image.jpg" \
  -F "description=A beautiful landscape photo" \
  -F "tags[]=nature,landscape,photography" \
  -F "isPublic=true" \
  -F "processingOptions[generateThumbnails]=true" \
  -F "processingOptions[optimizeImages]=true"
```

#### Initiate Multipart Upload

```http
POST /api/v1/storage/files/upload/multipart/initiate
Content-Type: application/json
Authorization: Bearer <token>
```

**Request Body:**
```typescript
interface InitiateMultipartRequest {
  fileName: string;             // File name
  totalSize: number;            // Total file size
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
interface MultipartUploadResponse {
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
POST /api/v1/storage/files/upload/multipart/complete
Content-Type: application/json
Authorization: Bearer <token>
```

**Request Body:**
```typescript
interface CompleteMultipartRequest {
  uploadId: string;            // Multipart upload ID
  parts: {
    partNumber: number;        // Part number (1-based)
    etag: string;             // ETag from upload response
  }[];
}
```

#### Get File Information

```http
GET /api/v1/storage/files/{fileId}
Authorization: Bearer <token>
```

**Query Parameters:**
```typescript
interface GetFileQuery {
  format?: 'metadata' | 'redirect' | 'download';  // Response format
  size?: string;                                    // Thumbnail size (e.g., "300_webp")
  quality?: number;                                 // Image quality (1-100)
  download?: boolean;                               // Force download
}
```

**Response (metadata format):**
```typescript
interface FileMetadataResponse {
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
    score: number;            // 0-10 quality score
    issues: string[];         // Detected quality issues
  };
  createdAt: string;
  updatedAt: string;
  accessCount: number;
  lastAccessedAt?: string;
}
```

#### Update File Metadata

```http
PUT /api/v1/storage/files/{fileId}/metadata
Content-Type: application/json
Authorization: Bearer <token>
```

**Request Body:**
```typescript
interface UpdateFileMetadataRequest {
  fileName?: string;
  description?: string;
  tags?: string[];
  isPublic?: boolean;
}
```

#### Delete File

```http
DELETE /api/v1/storage/files/{fileId}
Authorization: Bearer <token>
```

**Query Parameters:**
```typescript
interface DeleteFileQuery {
  permanent?: boolean;         // Permanent deletion (default: false)
}
```

**Response:**
```typescript
interface DeleteFileResponse {
  fileId: string;
  deleted: boolean;
  permanent: boolean;
  recoverable: boolean;
  recoveryDeadline?: string;   // Recovery deadline for soft deletes
}
```

### 2. Batch Operations Endpoints

#### Batch Upload

```http
POST /api/v1/storage/files/batch/upload
Content-Type: multipart/form-data
Authorization: Bearer <token>
```

**Response:**
```typescript
interface BatchUploadResponse {
  batchId: string;
  totalFiles: number;
  successful: FileUploadResponse[];
  failed: {
    fileName: string;
    error: string;
  }[];
  processingTime: number;
}
```

#### Batch Delete

```http
DELETE /api/v1/storage/files/batch
Content-Type: application/json
Authorization: Bearer <token>
```

**Request Body:**
```typescript
interface BatchDeleteRequest {
  fileIds: string[];
  permanent?: boolean;
}
```

#### Get Batch Status

```http
GET /api/v1/storage/batch/{batchId}/status
Authorization: Bearer <token>
```

### 3. Search and Discovery Endpoints

#### Search Files

```http
GET /api/v1/storage/files/search
Authorization: Bearer <token>
```

**Query Parameters:**
```typescript
interface SearchFilesQuery {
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
interface SearchFilesResponse {
  files: (FileMetadataResponse | {
    fileId: string;
    fileName: string;
    thumbnailUrl: string;
    score: number;            // Relevance score
  })[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  facets: {                   // Aggregation data
    mimeTypes: { value: string; count: number }[];
    tags: { value: string; count: number }[];
    sizes: { range: string; count: number }[];
  };
  searchTime: number;         // Search time in ms
}
```

#### Similar Images Search

```http
GET /api/v1/storage/files/{fileId}/similar
Authorization: Bearer <token>
```

**Query Parameters:**
```typescript
interface SimilarImagesQuery {
  limit?: number;             // Number of results (max 50)
  threshold?: number;         // Similarity threshold (0.0-1.0)
  includePublic?: boolean;    // Include public images
}
```

**Response:**
```typescript
interface SimilarImagesResponse {
  targetFileId: string;
  similarFiles: {
    fileId: string;
    fileName: string;
    thumbnailUrl: string;
    similarity: number;       // Similarity score (0.0-1.0)
    tags: string[];
  }[];
  searchTime: number;
}
```

#### Get Search Suggestions

```http
GET /api/v1/storage/files/search/suggestions
Authorization: Bearer <token>
```

**Query Parameters:**
```typescript
interface SearchSuggestionsQuery {
  query: string;              // Partial query
  type?: 'tags' | 'filenames' | 'all';
  limit?: number;
}
```

### 4. Organization Endpoints

#### Create Album/Folder

```http
POST /api/v1/storage/albums
Content-Type: application/json
Authorization: Bearer <token>
```

**Request Body:**
```typescript
interface CreateAlbumRequest {
  name: string;
  description?: string;
  isPublic?: boolean;
  parentAlbumId?: string;     // For nested albums
}
```

#### Add Files to Album

```http
POST /api/v1/storage/albums/{albumId}/files
Content-Type: application/json
Authorization: Bearer <token>
```

**Request Body:**
```typescript
interface AddFilesToAlbumRequest {
  fileIds: string[];
}
```

#### Get Album Contents

```http
GET /api/v1/storage/albums/{albumId}
Authorization: Bearer <token>
```

### 5. Analytics and Reporting Endpoints

#### Get Storage Analytics

```http
GET /api/v1/storage/analytics
Authorization: Bearer <token>
```

**Query Parameters:**
```typescript
interface StorageAnalyticsQuery {
  timeRange?: {
    start: string;
    end: string;
  };
  groupBy?: 'day' | 'week' | 'month';
  metrics?: ('uploads' | 'downloads' | 'storage_used' | 'bandwidth' | 'costs')[];
}
```

**Response:**
```typescript
interface StorageAnalyticsResponse {
  summary: {
    totalFiles: number;
    totalStorage: number;      // Bytes
    totalBandwidth: number;    // Bytes
    totalCost: number;         // USD
  };
  timeSeries: {
    timestamp: string;
    uploads: number;
    downloads: number;
    storageUsed: number;
    bandwidthUsed: number;
    cost: number;
  }[];
  breakdown: {
    byFileType: { mimeType: string; count: number; size: number }[];
    byTier: { tier: string; count: number; size: number; cost: number }[];
  };
}
```

#### Get File Access Logs

```http
GET /api/v1/storage/files/{fileId}/access-logs
Authorization: Bearer <token>
```

### 6. Admin Endpoints

#### Get System Status

```http
GET /api/v1/storage/admin/status
Authorization: Bearer <admin_token>
```

**Response:**
```typescript
interface SystemStatusResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version: string;
  uptime: number;             // Seconds
  storage: {
    totalCapacity: number;    // Bytes
    usedCapacity: number;     // Bytes
    availableCapacity: number;
    tierUsage: {
      hot: { used: number; capacity: number };
      standard: { used: number; capacity: number };
      cold: { used: number; capacity: number };
    };
  };
  performance: {
    uploadThroughput: number;  // MB/s
    downloadThroughput: number;
    averageResponseTime: number; // ms
    errorRate: number;         // percentage
  };
  processing: {
    queueSize: number;
    processingRate: number;    // files/minute
    failureRate: number;       // percentage
  };
}
```

#### Migrate File Between Tiers

```http
POST /api/v1/storage/admin/files/{fileId}/migrate
Content-Type: application/json
Authorization: Bearer <admin_token>
```

**Request Body:**
```typescript
interface MigrateFileRequest {
  targetTier: 'hot' | 'standard' | 'cold';
  reason?: string;
}
```

## GraphQL API Schema

### Schema Definition

```graphql
type Query {
  # File queries
  file(id: ID!): File
  files(
    filter: FileFilter
    sort: FileSort
    pagination: PaginationInput
  ): FileConnection!
  
  # Search queries
  searchFiles(
    query: String
    filter: SearchFilter
    sort: SearchSort
    pagination: PaginationInput
  ): SearchResult!
  
  similarImages(
    fileId: ID!
    limit: Int = 20
    threshold: Float = 0.7
  ): [SimilarImage!]!
  
  # Album queries
  album(id: ID!): Album
  albums(filter: AlbumFilter): [Album!]!
  
  # Analytics queries
  storageAnalytics(
    timeRange: TimeRangeInput
    metrics: [AnalyticsMetric!]
  ): StorageAnalytics!
}

type Mutation {
  # File mutations
  uploadFile(input: FileUploadInput!): FileUploadPayload!
  updateFileMetadata(id: ID!, input: UpdateFileMetadataInput!): File!
  deleteFile(id: ID!, permanent: Boolean = false): DeleteFilePayload!
  
  # Batch operations
  batchUpload(files: [FileUploadInput!]!): BatchUploadPayload!
  batchDelete(fileIds: [ID!]!, permanent: Boolean = false): BatchDeletePayload!
  
  # Album mutations
  createAlbum(input: CreateAlbumInput!): Album!
  addFilesToAlbum(albumId: ID!, fileIds: [ID!]!): Album!
  removeFilesFromAlbum(albumId: ID!, fileIds: [ID!]!): Album!
  
  # Processing mutations
  reprocessFile(id: ID!, options: ProcessingOptionsInput): File!
}

type Subscription {
  # Real-time updates
  fileProcessingStatus(fileId: ID!): ProcessingStatusUpdate!
  batchUploadProgress(batchId: ID!): BatchProgressUpdate!
  storageQuotaAlerts(userId: ID!): QuotaAlert!
}

# Core types
type File {
  id: ID!
  fileName: String!
  originalName: String!
  description: String
  tags: [String!]!
  mimeType: String!
  size: Int!
  hash: String!
  isPublic: Boolean!
  
  urls: FileUrls!
  processingStatus: ProcessingStatus!
  
  imageMetadata: ImageMetadata
  qualityAssessment: QualityAssessment
  
  createdAt: DateTime!
  updatedAt: DateTime!
  createdBy: User!
  
  # Analytics
  accessCount: Int!
  lastAccessedAt: DateTime
  downloadCount: Int!
  shareCount: Int!
}

type FileUrls {
  original: String!
  cdn: String!
  thumbnails: [ThumbnailUrl!]!
  optimized: [OptimizedUrl!]!
}

type ThumbnailUrl {
  size: String!              # e.g., "150_webp"
  url: String!
  width: Int!
  height: Int!
}

type OptimizedUrl {
  format: String!            # e.g., "webp", "avif"
  url: String!
  size: Int!                # File size in bytes
  quality: Int!             # Quality setting used
}

type ImageMetadata {
  width: Int!
  height: Int!
  format: String!
  colorSpace: String!
  channels: Int!
  hasAlpha: Boolean!
  orientation: Int
  exif: JSON               # EXIF data as JSON
}

type QualityAssessment {
  score: Float!            # 0.0-10.0
  issues: [String!]!
  recommendations: [String!]!
  enhancementAvailable: Boolean!
}

enum ProcessingStatus {
  UPLOADED
  PROCESSING
  COMPLETED
  FAILED
}

# Connection types for pagination
type FileConnection {
  edges: [FileEdge!]!
  pageInfo: PageInfo!
  totalCount: Int!
}

type FileEdge {
  node: File!
  cursor: String!
}

type PageInfo {
  hasNextPage: Boolean!
  hasPreviousPage: Boolean!
  startCursor: String
  endCursor: String
}

# Input types
input FileUploadInput {
  fileName: String
  description: String
  tags: [String!]
  isPublic: Boolean = false
  processingOptions: ProcessingOptionsInput
}

input ProcessingOptionsInput {
  generateThumbnails: Boolean = true
  optimizeImages: Boolean = true
  enhanceQuality: Boolean = false
  targetFormats: [String!] = ["webp", "jpeg"]
  thumbnailSizes: [Int!] = [150, 300, 600, 1200]
}

input FileFilter {
  mimeTypes: [String!]
  tags: [String!]
  sizeRange: SizeRangeInput
  dateRange: DateRangeInput
  isPublic: Boolean
  processingStatus: [ProcessingStatus!]
}

input SearchFilter {
  mimeTypes: [String!]
  tags: [String!]
  sizeRange: SizeRangeInput
  dateRange: DateRangeInput
  qualityRange: QualityRangeInput
  hasLocation: Boolean
}

input SizeRangeInput {
  min: Int
  max: Int
}

input DateRangeInput {
  start: DateTime!
  end: DateTime!
}

input QualityRangeInput {
  min: Float
  max: Float
}

input FileSort {
  field: FileSortField!
  direction: SortDirection!
}

enum FileSortField {
  CREATED_AT
  UPDATED_AT
  FILE_NAME
  FILE_SIZE
  QUALITY_SCORE
  ACCESS_COUNT
}

enum SortDirection {
  ASC
  DESC
}

# Album types
type Album {
  id: ID!
  name: String!
  description: String
  isPublic: Boolean!
  parentAlbum: Album
  childAlbums: [Album!]!
  files(pagination: PaginationInput): FileConnection!
  fileCount: Int!
  totalSize: Int!
  createdAt: DateTime!
  updatedAt: DateTime!
  createdBy: User!
}

input CreateAlbumInput {
  name: String!
  description: String
  isPublic: Boolean = false
  parentAlbumId: ID
}

# Analytics types
type StorageAnalytics {
  summary: StorageSummary!
  timeSeries: [StorageTimeSeriesPoint!]!
  breakdown: StorageBreakdown!
}

type StorageSummary {
  totalFiles: Int!
  totalStorage: Int!      # bytes
  totalBandwidth: Int!    # bytes
  totalCost: Float!       # USD
  averageFileSize: Float!
  growthRate: Float!      # percentage
}

type StorageTimeSeriesPoint {
  timestamp: DateTime!
  uploads: Int!
  downloads: Int!
  storageUsed: Int!
  bandwidthUsed: Int!
  cost: Float!
}

type StorageBreakdown {
  byFileType: [FileTypeBreakdown!]!
  byTier: [TierBreakdown!]!
  byUser: [UserStorageBreakdown!]!
}

type FileTypeBreakdown {
  mimeType: String!
  count: Int!
  size: Int!
  percentage: Float!
}

type TierBreakdown {
  tier: StorageTier!
  count: Int!
  size: Int!
  cost: Float!
}

enum StorageTier {
  HOT
  STANDARD
  COLD
}

# Search types
type SearchResult {
  files: [SearchResultFile!]!
  facets: SearchFacets!
  pagination: PaginationInfo!
  searchTime: Int!        # milliseconds
  totalResults: Int!
}

type SearchResultFile {
  file: File!
  score: Float!           # relevance score
  highlights: [SearchHighlight!]!
}

type SearchHighlight {
  field: String!
  fragments: [String!]!
}

type SearchFacets {
  mimeTypes: [FacetBucket!]!
  tags: [FacetBucket!]!
  sizes: [FacetBucket!]!
  qualityRanges: [FacetBucket!]!
}

type FacetBucket {
  value: String!
  count: Int!
}

type SimilarImage {
  file: File!
  similarity: Float!      # 0.0-1.0
  matchReason: String!
}

# Subscription types
type ProcessingStatusUpdate {
  fileId: ID!
  status: ProcessingStatus!
  progress: Float         # 0.0-1.0
  message: String
  completedAt: DateTime
}

type BatchProgressUpdate {
  batchId: ID!
  totalFiles: Int!
  processedFiles: Int!
  successfulFiles: Int!
  failedFiles: Int!
  progress: Float!        # 0.0-1.0
  estimatedCompletion: DateTime
}

type QuotaAlert {
  userId: ID!
  quotaType: QuotaType!
  currentUsage: Int!
  quotaLimit: Int!
  percentageUsed: Float!
  severity: AlertSeverity!
}

enum QuotaType {
  STORAGE_SIZE
  FILE_COUNT
  BANDWIDTH
  API_REQUESTS
}

enum AlertSeverity {
  INFO
  WARNING
  CRITICAL
}

# Utility types
scalar DateTime
scalar JSON

input PaginationInput {
  first: Int
  after: String
  last: Int
  before: String
}

type PaginationInfo {
  hasNext: Boolean!
  hasPrev: Boolean!
  total: Int!
  page: Int!
  pageSize: Int!
}

# User type (simplified)
type User {
  id: ID!
  email: String!
  name: String!
}
```

### Example GraphQL Queries

#### Get File with All Metadata
```graphql
query GetFile($fileId: ID!) {
  file(id: $fileId) {
    id
    fileName
    originalName
    description
    tags
    mimeType
    size
    hash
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
        size
        quality
      }
    }
    imageMetadata {
      width
      height
      format
      colorSpace
      hasAlpha
      exif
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
query SearchFiles($query: String!, $filter: SearchFilter, $pagination: PaginationInput) {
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

#### Subscribe to Processing Updates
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

## WebSocket API

### Connection & Authentication

```javascript
const socket = io('wss://api.imaginecreator.com/storage', {
  auth: {
    token: 'your-jwt-token'
  },
  transports: ['websocket']
});
```

### Event Types

#### File Upload Progress
```typescript
// Listen for upload progress
socket.on('upload_progress', (data: {
  fileId: string;
  bytesUploaded: number;
  totalBytes: number;
  progress: number;        // 0.0-1.0
  speed: number;          // bytes/second
  estimatedCompletion: string;
}) => {
  // Update UI with progress
});

// Listen for upload completion
socket.on('upload_complete', (data: {
  fileId: string;
  finalUrl: string;
  processingStatus: string;
}) => {
  // Handle upload completion
});
```

#### Processing Status Updates
```typescript
// Subscribe to processing updates
socket.emit('subscribe_processing', { fileId: 'file-123' });

socket.on('processing_update', (data: {
  fileId: string;
  status: 'processing' | 'completed' | 'failed';
  progress: number;
  stage: string;          // e.g., "thumbnail_generation", "optimization"
  result?: {
    thumbnailUrls: Record<string, string>;
    optimizedUrls: Record<string, string>;
  };
}) => {
  // Update processing status
});
```

#### Real-time Analytics
```typescript
// Subscribe to storage analytics
socket.emit('subscribe_analytics', {
  metrics: ['uploads', 'downloads', 'storage_used'],
  interval: 5000  // 5 seconds
});

socket.on('analytics_update', (data: {
  timestamp: string;
  metrics: {
    uploads: number;
    downloads: number;
    storage_used: number;
  };
}) => {
  // Update analytics dashboard
});
```

#### System Alerts
```typescript
socket.on('system_alert', (alert: {
  type: 'quota_warning' | 'processing_error' | 'system_maintenance';
  severity: 'info' | 'warning' | 'error';
  message: string;
  data?: any;
}) => {
  // Handle system alerts
});
```

## Error Handling

### HTTP Status Codes

- `200 OK` - Successful request
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request parameters
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., duplicate file)
- `413 Payload Too Large` - File size exceeds limit
- `415 Unsupported Media Type` - Unsupported file type
- `422 Unprocessable Entity` - Invalid file content
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error
- `503 Service Unavailable` - Service temporarily unavailable

### Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;                    // Machine-readable error code
    message: string;                 // Human-readable error message
    details?: Record<string, any>;   // Additional error details
    requestId: string;               // Request tracking ID
    timestamp: string;               // Error timestamp
  };
  suggestions?: string[];            // Suggested actions
}
```

### Common Error Codes

```typescript
enum StorageErrorCodes {
  // File errors
  FILE_NOT_FOUND = 'FILE_NOT_FOUND',
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  UNSUPPORTED_FILE_TYPE = 'UNSUPPORTED_FILE_TYPE',
  MALWARE_DETECTED = 'MALWARE_DETECTED',
  INVALID_FILE_CONTENT = 'INVALID_FILE_CONTENT',
  
  // Processing errors
  PROCESSING_FAILED = 'PROCESSING_FAILED',
  THUMBNAIL_GENERATION_FAILED = 'THUMBNAIL_GENERATION_FAILED',
  IMAGE_OPTIMIZATION_FAILED = 'IMAGE_OPTIMIZATION_FAILED',
  
  // Storage errors
  INSUFFICIENT_STORAGE = 'INSUFFICIENT_STORAGE',
  STORAGE_TIER_UNAVAILABLE = 'STORAGE_TIER_UNAVAILABLE',
  REPLICATION_FAILED = 'REPLICATION_FAILED',
  
  // Authentication errors
  INVALID_TOKEN = 'INVALID_TOKEN',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  
  // Rate limiting
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  
  // Validation errors
  INVALID_PARAMETERS = 'INVALID_PARAMETERS',
  MISSING_REQUIRED_FIELDS = 'MISSING_REQUIRED_FIELDS',
  INVALID_FILE_NAME = 'INVALID_FILE_NAME',
  
  // System errors
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR'
}
```

## Client SDKs

### TypeScript/JavaScript SDK

#### Installation
```bash
npm install @imaginecreator/storage-sdk
```

#### Usage Example
```typescript
import { StorageClient } from '@imaginecreator/storage-sdk';

const client = new StorageClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.imaginecreator.com/storage/v1'
});

// Upload file
const uploadResult = await client.uploadFile({
  file: fileBlob,
  fileName: 'image.jpg',
  options: {
    generateThumbnails: true,
    optimizeImages: true
  }
});

// Get file metadata
const fileInfo = await client.getFile(uploadResult.fileId);

// Search files
const searchResults = await client.searchFiles({
  query: 'landscape',
  tags: ['nature'],
  pagination: { limit: 20 }
});

// Upload with progress tracking
await client.uploadFile({
  file: fileBlob,
  onProgress: (progress) => {
    console.log(`Upload progress: ${progress.percentage}%`);
  }
});

// Subscribe to processing updates
client.subscribeToProcessing(fileId, (update) => {
  console.log(`Processing: ${update.status} - ${update.progress}%`);
});
```

### Python SDK

#### Installation
```bash
pip install imaginecreator-storage
```

#### Usage Example
```python
from imaginecreator_storage import StorageClient

client = StorageClient(
    api_key='your-api-key',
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

# Get file metadata
file_info = client.get_file(result.file_id)

# Search files
search_results = client.search_files(
    query='landscape',
    tags=['nature'],
    pagination={'limit': 20}
)

# Batch operations
batch_result = client.batch_upload([
    {'file': file1, 'file_name': 'image1.jpg'},
    {'file': file2, 'file_name': 'image2.jpg'}
])
```

### cURL Examples

#### Upload File
```bash
curl -X POST https://api.imaginecreator.com/storage/v1/api/v1/storage/files/upload \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@image.jpg" \
  -F "fileName=my-image.jpg" \
  -F "processingOptions[generateThumbnails]=true"
```

#### Search Files
```bash
curl -X GET "https://api.imaginecreator.com/storage/v1/api/v1/storage/files/search?query=landscape&tags[]=nature&limit=20" \
  -H "Authorization: Bearer $JWT_TOKEN"
```

#### Get File Metadata
```bash
curl -X GET "https://api.imaginecreator.com/storage/v1/api/v1/storage/files/$FILE_ID?format=metadata" \
  -H "Authorization: Bearer $JWT_TOKEN"
```

## Rate Limits

### Default Rate Limits

| Endpoint Category | Requests per Minute | Burst Limit |
|------------------|-------------------|-------------|
| File Upload | 60 | 10 |
| File Download | 1000 | 50 |
| Metadata Operations | 300 | 30 |
| Search Operations | 120 | 20 |
| Admin Operations | 30 | 5 |

### Rate Limit Headers

```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 58
X-RateLimit-Reset: 1640995200
X-RateLimit-Burst-Limit: 10
X-RateLimit-Burst-Remaining: 9
```

## Security Considerations

### Content Security
- Malware scanning on all uploads
- Content type validation
- File size restrictions
- EXIF data sanitization

### Access Control
- JWT-based authentication
- Role-based permissions
- File-level access control
- Temporary access tokens

### Data Protection
- Encryption at rest (AES-256)
- Encryption in transit (TLS 1.3)
- Secure file deletion
- Privacy compliance (GDPR/CCPA)

This comprehensive API specification provides all the necessary information for integrating with the Storage Service, including RESTful endpoints, GraphQL schema, WebSocket events, and client SDK usage examples.