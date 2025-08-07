# Storage Service - Architecture

## System Architecture Overview

The Storage Service implements a distributed, cloud-native architecture designed
to provide scalable file storage, intelligent content processing, and global
content delivery for the ImagineCreator ecosystem. The service follows a
microservices pattern with event-driven architecture to handle high-throughput
storage operations while maintaining optimal performance and cost efficiency.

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
│                 Global Content Delivery Layer                  │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                    CDN (CloudFlare)                         │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │ │
│  │  │  US East    │ │  EU West    │ │  Asia Pac   │           │ │
│  │  │  Edge Cache │ │  Edge Cache │ │  Edge Cache │           │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘           │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│         Storage Service API Gateway Layer (Port 8093)          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  RESTful API    │  │   GraphQL API   │  │  WebSocket API  │ │
│  │   (Upload)      │  │   (Queries)     │  │  (Real-time)    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Application Services Layer                    │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  File Manager   │  │ Image Processor │  │  Search Engine  │ │
│  │   Controller    │  │   Controller    │  │   Controller    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  Metadata       │  │  Cache Manager  │  │  Security       │ │
│  │  Controller     │  │   Controller    │  │  Controller     │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Processing Layer                            │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │            Event-Driven Processing Pipeline                 │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │ │
│  │  │   Upload    │ │   Process   │ │  Optimize   │           │ │
│  │  │   Queue     │ │   Queue     │ │   Queue     │           │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘           │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Data Storage Layer                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Object Store  │  │    Metadata     │  │     Cache       │ │
│  │   (MinIO/S3)    │  │  (PostgreSQL)   │  │    (Redis)      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐                      │
│  │   Search Index  │  │   Vector DB     │                      │
│  │ (Elasticsearch) │  │   (Pinecone)    │                      │
│  └─────────────────┘  └─────────────────┘                      │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Data Flow Architecture

```typescript
// Complete file storage and processing pipeline
┌─────────────────────────────────────────────────────────────────┐
│                      File Storage Pipeline                     │
│                                                                 │
│  Client Upload Request                                         │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     1. Upload Validation & Auth           │
│  │  API Gateway    │ ──► ● JWT/API key validation              │
│  │  & Auth Layer   │     ● File type and size validation      │
│  └─────────────────┘     ● Rate limiting and quota checks     │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     2. Multipart Upload Management        │
│  │  Upload         │ ──► ● Chunked upload coordination         │
│  │  Manager        │     ● Resume capability for large files  │
│  └─────────────────┘     ● Progress tracking and reporting    │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     3. Content Validation & Security      │
│  │  Content        │ ──► ● Malware scanning and threat detect │
│  │  Validator      │     ● Content policy enforcement         │
│  └─────────────────┘     ● Hash generation for deduplication  │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     4. Object Storage & Replication       │
│  │  Object Store   │ ──► ● Multi-region storage replication   │
│  │  (Primary)      │     ● Metadata extraction and indexing   │
│  └─────────────────┘     ● Event publishing for processing    │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     5. Async Processing Pipeline          │
│  │  Background     │ ──► ● Thumbnail generation (multiple)     │
│  │  Processing     │     ● Format conversion and optimization  │
│  └─────────────────┘     ● AI-powered quality enhancement     │
│       │                                                         │
│       ▼                                                         │
│   Client Response (Upload Complete)                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components Architecture

### 1. File Management Controller

```typescript
@Controller('/api/v1/storage/files')
export class FileController {
  constructor(
    private readonly fileService: FileService,
    private readonly uploadService: UploadService,
    private readonly securityService: SecurityService,
    private readonly metadataService: MetadataService
  ) {}

  @Post('/upload')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 100 * 1024 * 1024, // 100MB max file size
        files: 1,
      },
      fileFilter: (req, file, cb) => {
        const allowedMimes = [
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/avif',
          'image/svg+xml',
        ];
        cb(null, allowedMimes.includes(file.mimetype));
      },
    })
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadDto: FileUploadDto,
    @User() user: UserContext
  ): Promise<FileUploadResponseDto> {
    const startTime = Date.now();

    try {
      // 1. Security validation
      await this.securityService.validateFileContent(file);

      // 2. Check for duplicates
      const fileHash = await this.calculateFileHash(file.buffer);
      const existingFile = await this.fileService.findByHash(fileHash, user.id);

      if (existingFile && uploadDto.allowDuplicates !== true) {
        return {
          fileId: existingFile.id,
          url: existingFile.url,
          duplicate: true,
          processingTime: Date.now() - startTime,
        };
      }

      // 3. Generate unique file identifier
      const fileId = this.generateFileId();
      const fileName = uploadDto.fileName || file.originalname;
      const sanitizedName = this.sanitizeFileName(fileName);

      // 4. Create metadata record
      const metadata = await this.metadataService.createFileMetadata({
        fileId,
        userId: user.id,
        originalName: file.originalname,
        fileName: sanitizedName,
        mimeType: file.mimetype,
        size: file.size,
        hash: fileHash,
        tags: uploadDto.tags,
        description: uploadDto.description,
        isPublic: uploadDto.isPublic || false,
      });

      // 5. Upload to object storage
      const uploadResult = await this.uploadService.uploadFile({
        fileId,
        buffer: file.buffer,
        mimeType: file.mimetype,
        metadata: {
          userId: user.id,
          originalName: file.originalname,
          uploadTime: new Date().toISOString(),
        },
      });

      // 6. Queue background processing
      await this.queueBackgroundProcessing({
        fileId,
        userId: user.id,
        originalBuffer: file.buffer,
        mimeType: file.mimetype,
        processingOptions: uploadDto.processingOptions,
      });

      // 7. Update metadata with storage URLs
      await this.metadataService.updateFileUrls(fileId, {
        originalUrl: uploadResult.url,
        cdnUrl: this.generateCdnUrl(fileId),
        status: 'processing',
      });

      return {
        fileId,
        url: uploadResult.url,
        cdnUrl: this.generateCdnUrl(fileId),
        thumbnailUrls: [], // Will be populated after processing
        metadata: {
          size: file.size,
          mimeType: file.mimetype,
          hash: fileHash,
        },
        processingTime: Date.now() - startTime,
        status: 'uploaded',
      };
    } catch (error) {
      this.logger.error(`File upload failed for user ${user.id}`, error);
      throw new BadRequestException(`Upload failed: ${error.message}`);
    }
  }

  @Post('/upload/multipart/initiate')
  @UseGuards(JwtAuthGuard)
  async initiateMultipartUpload(
    @Body() initiateDto: InitiateMultipartDto,
    @User() user: UserContext
  ): Promise<MultipartUploadResponseDto> {
    try {
      // 1. Validate file parameters
      await this.validateMultipartUpload(initiateDto, user);

      // 2. Calculate number of parts needed
      const partSize = 5 * 1024 * 1024; // 5MB parts
      const totalParts = Math.ceil(initiateDto.totalSize / partSize);

      // 3. Initiate multipart upload with storage provider
      const uploadSession = await this.uploadService.initiateMultipartUpload({
        fileId: this.generateFileId(),
        fileName: initiateDto.fileName,
        totalSize: initiateDto.totalSize,
        mimeType: initiateDto.mimeType,
        userId: user.id,
      });

      // 4. Generate presigned URLs for each part
      const presignedUrls = await Promise.all(
        Array.from({ length: totalParts }, (_, i) =>
          this.uploadService.generatePresignedUploadUrl({
            uploadId: uploadSession.uploadId,
            partNumber: i + 1,
            expiresIn: 3600, // 1 hour
          })
        )
      );

      return {
        uploadId: uploadSession.uploadId,
        fileId: uploadSession.fileId,
        partSize,
        totalParts,
        presignedUrls,
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
      };
    } catch (error) {
      this.logger.error(`Multipart upload initiation failed`, error);
      throw new BadRequestException(
        `Failed to initiate upload: ${error.message}`
      );
    }
  }

  @Post('/upload/multipart/complete')
  @UseGuards(JwtAuthGuard)
  async completeMultipartUpload(
    @Body() completeDto: CompleteMultipartDto,
    @User() user: UserContext
  ): Promise<FileUploadResponseDto> {
    try {
      // 1. Validate all parts were uploaded
      const uploadSession = await this.uploadService.getUploadSession(
        completeDto.uploadId
      );

      if (uploadSession.userId !== user.id) {
        throw new ForbiddenException('Unauthorized access to upload session');
      }

      // 2. Complete multipart upload
      const completeResult = await this.uploadService.completeMultipartUpload({
        uploadId: completeDto.uploadId,
        parts: completeDto.parts,
      });

      // 3. Create metadata record
      const metadata = await this.metadataService.createFileMetadata({
        fileId: uploadSession.fileId,
        userId: user.id,
        originalName: uploadSession.fileName,
        fileName: this.sanitizeFileName(uploadSession.fileName),
        mimeType: uploadSession.mimeType,
        size: uploadSession.totalSize,
        hash: completeResult.fileHash,
        isPublic: false,
      });

      // 4. Queue background processing
      await this.queueBackgroundProcessing({
        fileId: uploadSession.fileId,
        userId: user.id,
        storageKey: completeResult.storageKey,
        mimeType: uploadSession.mimeType,
      });

      return {
        fileId: uploadSession.fileId,
        url: completeResult.url,
        cdnUrl: this.generateCdnUrl(uploadSession.fileId),
        status: 'uploaded',
      };
    } catch (error) {
      this.logger.error(`Multipart upload completion failed`, error);
      throw new BadRequestException(
        `Failed to complete upload: ${error.message}`
      );
    }
  }

  @Get('/:fileId')
  @UseGuards(OptionalJwtAuthGuard)
  async getFile(
    @Param('fileId') fileId: string,
    @Query() query: FileAccessQueryDto,
    @User() user?: UserContext,
    @Res() response?: Response
  ): Promise<FileResponseDto | void> {
    try {
      // 1. Get file metadata
      const fileMetadata = await this.metadataService.getFileMetadata(fileId);

      if (!fileMetadata) {
        throw new NotFoundException('File not found');
      }

      // 2. Check access permissions
      const hasAccess = await this.checkFileAccess(fileMetadata, user);
      if (!hasAccess) {
        throw new ForbiddenException('Access denied');
      }

      // 3. Determine optimal delivery method
      const deliveryOptions = await this.determineDeliveryOptions(
        fileMetadata,
        query,
        this.getClientCapabilities(request)
      );

      // 4. Handle different response types
      if (query.download === 'true') {
        // Direct download
        const fileStream = await this.fileService.getFileStream(fileId);
        response.setHeader(
          'Content-Disposition',
          `attachment; filename="${fileMetadata.fileName}"`
        );
        response.setHeader('Content-Type', fileMetadata.mimeType);
        fileStream.pipe(response);
      } else if (query.format === 'metadata') {
        // Return metadata only
        return {
          fileId,
          fileName: fileMetadata.fileName,
          mimeType: fileMetadata.mimeType,
          size: fileMetadata.size,
          createdAt: fileMetadata.createdAt,
          updatedAt: fileMetadata.updatedAt,
          urls: {
            original: fileMetadata.originalUrl,
            cdn: fileMetadata.cdnUrl,
            thumbnails: fileMetadata.thumbnailUrls,
          },
          tags: fileMetadata.tags,
          description: fileMetadata.description,
        };
      } else {
        // Redirect to CDN or optimized version
        const redirectUrl = this.selectOptimalUrl(
          fileMetadata,
          deliveryOptions
        );
        response.redirect(302, redirectUrl);
      }

      // 5. Track access for analytics
      await this.trackFileAccess(fileId, user?.id, {
        userAgent: request.headers['user-agent'],
        ip: this.getClientIp(request),
        format: query.format,
        download: query.download === 'true',
      });
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`File retrieval failed for ${fileId}`, error);
      throw new InternalServerErrorException('Failed to retrieve file');
    }
  }

  @Delete('/:fileId')
  @UseGuards(JwtAuthGuard)
  async deleteFile(
    @Param('fileId') fileId: string,
    @User() user: UserContext,
    @Query('permanent') permanent?: boolean
  ): Promise<DeleteFileResponseDto> {
    try {
      // 1. Get file metadata and verify ownership
      const fileMetadata = await this.metadataService.getFileMetadata(fileId);

      if (!fileMetadata) {
        throw new NotFoundException('File not found');
      }

      if (fileMetadata.userId !== user.id && !user.roles.includes('admin')) {
        throw new ForbiddenException('Access denied');
      }

      // 2. Perform soft delete by default
      if (!permanent) {
        await this.metadataService.softDeleteFile(fileId);
        return {
          fileId,
          deleted: true,
          permanent: false,
          recoverable: true,
          recoveryDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        };
      }

      // 3. Permanent deletion (requires admin or explicit user action)
      await this.performPermanentDeletion(fileId, fileMetadata);

      return {
        fileId,
        deleted: true,
        permanent: true,
        recoverable: false,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(`File deletion failed for ${fileId}`, error);
      throw new InternalServerErrorException('Failed to delete file');
    }
  }

  private async calculateFileHash(buffer: Buffer): Promise<string> {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }

  private generateFileId(): string {
    const { v4: uuidv4 } = require('uuid');
    return uuidv4();
  }

  private sanitizeFileName(fileName: string): string {
    // Remove potentially dangerous characters
    return fileName.replace(/[^a-zA-Z0-9.-_]/g, '_').substring(0, 255);
  }

  private generateCdnUrl(fileId: string): string {
    const cdnDomain = this.configService.get<string>('CDN_DOMAIN');
    return `https://${cdnDomain}/files/${fileId}`;
  }

  private async queueBackgroundProcessing(
    options: BackgroundProcessingOptions
  ): Promise<void> {
    await this.queueService.add('file-processing', options, {
      priority: options.priority || 10,
      delay: 1000, // 1 second delay to ensure upload is committed
      attempts: 3,
      backoff: 'exponential',
    });
  }
}
```

### 2. Image Processing Pipeline

```typescript
@Injectable()
export class ImageProcessingService {
  private readonly logger = new Logger(ImageProcessingService.name);

  constructor(
    private readonly objectStorageService: ObjectStorageService,
    private readonly metadataService: MetadataService,
    private readonly qualityService: QualityAssessmentService,
    private readonly configService: ConfigService
  ) {}

  @Process('file-processing')
  async processImage(job: Job<BackgroundProcessingOptions>): Promise<void> {
    const { fileId, userId, processingOptions } = job.data;

    try {
      this.logger.log(`Starting image processing for file ${fileId}`);

      // 1. Download original image from storage
      const originalImage =
        await this.objectStorageService.downloadFile(fileId);

      // 2. Load image and extract metadata
      const imageMetadata = await this.extractImageMetadata(
        originalImage.buffer
      );

      // 3. Generate multiple thumbnail sizes
      const thumbnails = await this.generateThumbnails(originalImage.buffer, {
        sizes: [150, 300, 600, 1200],
        formats: ['webp', 'jpeg'],
        quality: 85,
      });

      // 4. Optimize original image
      const optimizedVersions = await this.optimizeImage(originalImage.buffer, {
        formats: ['webp', 'avif', 'jpeg'],
        quality: processingOptions?.quality || 90,
        progressive: true,
      });

      // 5. AI-powered quality assessment
      const qualityAssessment = await this.qualityService.assessImage(
        originalImage.buffer
      );

      // 6. Generate enhanced version if quality is below threshold
      let enhancedVersion: Buffer | null = null;
      if (qualityAssessment.score < 7.0 && processingOptions?.enhanceQuality) {
        enhancedVersion = await this.qualityService.enhanceImage(
          originalImage.buffer
        );
      }

      // 7. Upload all versions to storage
      const uploadResults = await this.uploadProcessedVersions({
        fileId,
        thumbnails,
        optimizedVersions,
        enhancedVersion,
        userId,
      });

      // 8. Extract and store visual embeddings for similarity search
      const visualEmbedding = await this.extractVisualEmbedding(
        originalImage.buffer
      );

      // 9. Update metadata with processing results
      await this.metadataService.updateFileProcessingResults(fileId, {
        thumbnailUrls: uploadResults.thumbnailUrls,
        optimizedUrls: uploadResults.optimizedUrls,
        enhancedUrl: uploadResults.enhancedUrl,
        imageMetadata,
        qualityAssessment,
        visualEmbedding,
        processingCompletedAt: new Date(),
        status: 'completed',
      });

      // 10. Publish processing completion event
      await this.publishProcessingEvent(fileId, 'completed', uploadResults);

      this.logger.log(`Image processing completed for file ${fileId}`);
    } catch (error) {
      this.logger.error(`Image processing failed for file ${fileId}`, error);

      // Update status to failed
      await this.metadataService.updateProcessingStatus(
        fileId,
        'failed',
        error.message
      );

      // Publish failure event
      await this.publishProcessingEvent(fileId, 'failed', {
        error: error.message,
      });

      throw error;
    }
  }

  private async generateThumbnails(
    imageBuffer: Buffer,
    options: ThumbnailOptions
  ): Promise<ThumbnailResult[]> {
    const sharp = require('sharp');
    const results: ThumbnailResult[] = [];

    for (const size of options.sizes) {
      for (const format of options.formats) {
        try {
          const thumbnail = await sharp(imageBuffer)
            .resize(size, size, {
              fit: 'inside',
              withoutEnlargement: true,
            })
            .toFormat(format, {
              quality: options.quality,
              progressive: format === 'jpeg',
              effort: format === 'webp' ? 6 : undefined,
            })
            .toBuffer();

          results.push({
            size,
            format,
            buffer: thumbnail,
            width: size,
            height: size,
          });
        } catch (error) {
          this.logger.error(
            `Thumbnail generation failed for size ${size}, format ${format}`,
            error
          );
        }
      }
    }

    return results;
  }

  private async optimizeImage(
    imageBuffer: Buffer,
    options: OptimizationOptions
  ): Promise<OptimizedResult[]> {
    const sharp = require('sharp');
    const results: OptimizedResult[] = [];

    // Get original image metadata
    const metadata = await sharp(imageBuffer).metadata();

    for (const format of options.formats) {
      try {
        let pipeline = sharp(imageBuffer);

        // Apply format-specific optimizations
        switch (format) {
          case 'webp':
            pipeline = pipeline.webp({
              quality: options.quality,
              effort: 6,
              lossless: options.quality >= 95,
            });
            break;

          case 'avif':
            pipeline = pipeline.avif({
              quality: options.quality,
              effort: 8,
              lossless: options.quality >= 95,
            });
            break;

          case 'jpeg':
            pipeline = pipeline.jpeg({
              quality: options.quality,
              progressive: options.progressive,
              mozjpeg: true,
            });
            break;

          case 'png':
            pipeline = pipeline.png({
              compressionLevel: 9,
              adaptiveFiltering: true,
            });
            break;
        }

        const optimizedBuffer = await pipeline.toBuffer();

        results.push({
          format,
          buffer: optimizedBuffer,
          originalSize: imageBuffer.length,
          optimizedSize: optimizedBuffer.length,
          compressionRatio: 1 - optimizedBuffer.length / imageBuffer.length,
          width: metadata.width!,
          height: metadata.height!,
        });
      } catch (error) {
        this.logger.error(
          `Image optimization failed for format ${format}`,
          error
        );
      }
    }

    return results;
  }

  private async extractImageMetadata(
    imageBuffer: Buffer
  ): Promise<ImageMetadata> {
    const sharp = require('sharp');
    const exifReader = require('exif-reader');

    try {
      const metadata = await sharp(imageBuffer).metadata();

      // Extract EXIF data if available
      let exifData = {};
      if (metadata.exif) {
        try {
          exifData = exifReader(metadata.exif);
        } catch (error) {
          this.logger.warn('Failed to parse EXIF data', error);
        }
      }

      return {
        width: metadata.width!,
        height: metadata.height!,
        format: metadata.format!,
        colorSpace: metadata.space!,
        channels: metadata.channels!,
        depth: metadata.depth!,
        density: metadata.density,
        hasAlpha: metadata.hasAlpha || false,
        isAnimated: metadata.pages ? metadata.pages > 1 : false,
        orientation: metadata.orientation,
        exif: exifData,
        icc: metadata.icc ? metadata.icc.toString('base64') : undefined,
      };
    } catch (error) {
      this.logger.error('Failed to extract image metadata', error);
      throw new Error('Invalid image format or corrupted file');
    }
  }

  private async extractVisualEmbedding(imageBuffer: Buffer): Promise<number[]> {
    try {
      // This would integrate with a computer vision service like OpenAI CLIP
      // or a custom CNN model for generating visual embeddings

      // Placeholder implementation using perceptual hash
      const sharp = require('sharp');
      const imageHash = require('image-hash');

      // Resize to standard size for consistent hashing
      const resizedBuffer = await sharp(imageBuffer)
        .resize(256, 256, { fit: 'fill' })
        .greyscale()
        .toBuffer();

      // Generate perceptual hash (simplified embedding)
      return new Promise((resolve, reject) => {
        imageHash.hash(resizedBuffer, 8, true, (error: Error, data: string) => {
          if (error) {
            reject(error);
          } else {
            // Convert hex hash to numeric array
            const embedding = data.split('').map(char => parseInt(char, 16));
            resolve(embedding);
          }
        });
      });
    } catch (error) {
      this.logger.error('Failed to extract visual embedding', error);
      return [];
    }
  }

  private async uploadProcessedVersions(options: {
    fileId: string;
    thumbnails: ThumbnailResult[];
    optimizedVersions: OptimizedResult[];
    enhancedVersion: Buffer | null;
    userId: string;
  }): Promise<UploadResults> {
    const results: UploadResults = {
      thumbnailUrls: {},
      optimizedUrls: {},
      enhancedUrl: null,
    };

    try {
      // Upload thumbnails
      const thumbnailPromises = options.thumbnails.map(async thumbnail => {
        const key = `${options.fileId}/thumbnails/${thumbnail.size}x${thumbnail.size}.${thumbnail.format}`;
        const url = await this.objectStorageService.uploadBuffer({
          key,
          buffer: thumbnail.buffer,
          contentType: `image/${thumbnail.format}`,
          metadata: {
            userId: options.userId,
            type: 'thumbnail',
            size: `${thumbnail.size}x${thumbnail.size}`,
            format: thumbnail.format,
          },
        });

        results.thumbnailUrls[`${thumbnail.size}_${thumbnail.format}`] = url;
      });

      // Upload optimized versions
      const optimizedPromises = options.optimizedVersions.map(
        async optimized => {
          const key = `${options.fileId}/optimized/${optimized.format}`;
          const url = await this.objectStorageService.uploadBuffer({
            key,
            buffer: optimized.buffer,
            contentType: `image/${optimized.format}`,
            metadata: {
              userId: options.userId,
              type: 'optimized',
              format: optimized.format,
              compressionRatio: optimized.compressionRatio.toString(),
            },
          });

          results.optimizedUrls[optimized.format] = url;
        }
      );

      // Upload enhanced version if available
      let enhancedPromise: Promise<void> = Promise.resolve();
      if (options.enhancedVersion) {
        enhancedPromise = (async () => {
          const key = `${options.fileId}/enhanced/original`;
          results.enhancedUrl = await this.objectStorageService.uploadBuffer({
            key,
            buffer: options.enhancedVersion!,
            contentType: 'image/png', // Enhanced images are typically PNG
            metadata: {
              userId: options.userId,
              type: 'enhanced',
            },
          });
        })();
      }

      // Wait for all uploads to complete
      await Promise.all([
        ...thumbnailPromises,
        ...optimizedPromises,
        enhancedPromise,
      ]);

      return results;
    } catch (error) {
      this.logger.error('Failed to upload processed versions', error);
      throw error;
    }
  }

  private async publishProcessingEvent(
    fileId: string,
    status: string,
    data: any
  ): Promise<void> {
    await this.eventService.publish('file.processing.completed', {
      fileId,
      status,
      timestamp: new Date().toISOString(),
      data,
    });
  }
}
```

### 3. Search and Discovery Engine

```typescript
@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);
  private elasticsearchClient: ElasticsearchService;
  private vectorClient: VectorDatabaseClient;

  constructor(
    private readonly elasticsearchService: ElasticsearchService,
    private readonly metadataService: MetadataService,
    private readonly configService: ConfigService
  ) {
    this.elasticsearchClient = elasticsearchService;
    this.initializeVectorClient();
  }

  async indexFile(fileMetadata: FileMetadata): Promise<void> {
    try {
      // 1. Create Elasticsearch document
      const document = {
        fileId: fileMetadata.fileId,
        userId: fileMetadata.userId,
        fileName: fileMetadata.fileName,
        description: fileMetadata.description,
        tags: fileMetadata.tags,
        mimeType: fileMetadata.mimeType,
        size: fileMetadata.size,
        width: fileMetadata.imageMetadata?.width,
        height: fileMetadata.imageMetadata?.height,
        colorSpace: fileMetadata.imageMetadata?.colorSpace,
        createdAt: fileMetadata.createdAt,
        isPublic: fileMetadata.isPublic,
        qualityScore: fileMetadata.qualityAssessment?.score,
        searchText: this.buildSearchText(fileMetadata),
      };

      // 2. Index in Elasticsearch
      await this.elasticsearchClient.index({
        index: 'files',
        id: fileMetadata.fileId,
        body: document,
      });

      // 3. Index visual embedding in vector database
      if (fileMetadata.visualEmbedding) {
        await this.vectorClient.upsert({
          id: fileMetadata.fileId,
          vector: fileMetadata.visualEmbedding,
          metadata: {
            userId: fileMetadata.userId,
            fileName: fileMetadata.fileName,
            tags: fileMetadata.tags,
          },
        });
      }

      this.logger.log(`File ${fileMetadata.fileId} indexed successfully`);
    } catch (error) {
      this.logger.error(`Failed to index file ${fileMetadata.fileId}`, error);
      throw error;
    }
  }

  async searchFiles(
    query: SearchQueryDto,
    user: UserContext
  ): Promise<SearchResultsDto> {
    try {
      const startTime = Date.now();

      // 1. Build Elasticsearch query
      const searchQuery = this.buildElasticsearchQuery(query, user);

      // 2. Execute search
      const searchResult = await this.elasticsearchClient.search({
        index: 'files',
        body: searchQuery,
        size: query.limit || 20,
        from: query.offset || 0,
      });

      // 3. Process results
      const files = searchResult.body.hits.hits.map((hit: any) => ({
        fileId: hit._source.fileId,
        fileName: hit._source.fileName,
        description: hit._source.description,
        tags: hit._source.tags,
        thumbnailUrl: this.generateThumbnailUrl(hit._source.fileId, '300_webp'),
        score: hit._score,
        highlights: hit.highlight,
      }));

      // 4. Get aggregations for faceted search
      const facets = this.processFacets(searchResult.body.aggregations);

      return {
        files,
        facets,
        total: searchResult.body.hits.total.value,
        searchTime: Date.now() - startTime,
        query: query.query,
      };
    } catch (error) {
      this.logger.error('File search failed', error);
      throw new BadRequestException(`Search failed: ${error.message}`);
    }
  }

  async searchSimilarImages(
    fileId: string,
    options: SimilaritySearchOptions,
    user: UserContext
  ): Promise<SimilarImagesDto> {
    try {
      // 1. Get the target file's embedding
      const targetFile = await this.metadataService.getFileMetadata(fileId);

      if (!targetFile || !targetFile.visualEmbedding) {
        throw new BadRequestException(
          'File not found or no visual embedding available'
        );
      }

      // 2. Perform vector similarity search
      const similarFiles = await this.vectorClient.query({
        vector: targetFile.visualEmbedding,
        topK: options.limit || 20,
        threshold: options.threshold || 0.7,
        filter: {
          userId: user.id, // Only search user's files unless public search enabled
        },
      });

      // 3. Get metadata for similar files
      const fileMetadata = await Promise.all(
        similarFiles.matches.map(async match => {
          const metadata = await this.metadataService.getFileMetadata(match.id);
          return {
            ...metadata,
            similarity: match.score,
          };
        })
      );

      return {
        targetFileId: fileId,
        similarFiles: fileMetadata.map(file => ({
          fileId: file.fileId,
          fileName: file.fileName,
          thumbnailUrl: this.generateThumbnailUrl(file.fileId, '300_webp'),
          similarity: file.similarity,
          tags: file.tags,
        })),
        searchTime: Date.now() - Date.now(), // Placeholder timing
      };
    } catch (error) {
      this.logger.error(`Similar image search failed for ${fileId}`, error);
      throw new BadRequestException(
        `Similar image search failed: ${error.message}`
      );
    }
  }

  async getSearchSuggestions(
    partial: string,
    user: UserContext
  ): Promise<SearchSuggestionsDto> {
    try {
      // 1. Get tag suggestions
      const tagSuggestions = await this.elasticsearchClient.search({
        index: 'files',
        body: {
          query: {
            bool: {
              must: [
                {
                  bool: {
                    should: [
                      { term: { userId: user.id } },
                      { term: { isPublic: true } },
                    ],
                  },
                },
              ],
            },
          },
          aggs: {
            tag_suggestions: {
              terms: {
                field: 'tags.keyword',
                include: `.*${partial}.*`,
                size: 10,
              },
            },
          },
          size: 0,
        },
      });

      // 2. Get filename suggestions
      const filenameSuggestions = await this.elasticsearchClient.search({
        index: 'files',
        body: {
          suggest: {
            filename_suggest: {
              prefix: partial,
              completion: {
                field: 'fileName.suggest',
                size: 10,
              },
            },
          },
          query: {
            bool: {
              should: [
                { term: { userId: user.id } },
                { term: { isPublic: true } },
              ],
            },
          },
          size: 0,
        },
      });

      return {
        tags: tagSuggestions.body.aggregations.tag_suggestions.buckets.map(
          (bucket: any) => bucket.key
        ),
        filenames:
          filenameSuggestions.body.suggest.filename_suggest[0].options.map(
            (option: any) => option.text
          ),
        partial,
      };
    } catch (error) {
      this.logger.error('Search suggestions failed', error);
      return { tags: [], filenames: [], partial };
    }
  }

  private buildElasticsearchQuery(
    query: SearchQueryDto,
    user: UserContext
  ): any {
    const must: any[] = [];
    const should: any[] = [];
    const filter: any[] = [];

    // 1. Text search
    if (query.query) {
      should.push({
        multi_match: {
          query: query.query,
          fields: ['fileName^2', 'description^1.5', 'tags^2', 'searchText'],
          fuzziness: 'AUTO',
        },
      });

      should.push({
        wildcard: {
          'fileName.keyword': `*${query.query}*`,
        },
      });
    }

    // 2. Access control
    filter.push({
      bool: {
        should: [{ term: { userId: user.id } }, { term: { isPublic: true } }],
      },
    });

    // 3. File type filter
    if (query.mimeTypes && query.mimeTypes.length > 0) {
      filter.push({
        terms: {
          mimeType: query.mimeTypes,
        },
      });
    }

    // 4. Size filter
    if (query.minSize || query.maxSize) {
      const sizeFilter: any = {};
      if (query.minSize) sizeFilter.gte = query.minSize;
      if (query.maxSize) sizeFilter.lte = query.maxSize;

      filter.push({
        range: {
          size: sizeFilter,
        },
      });
    }

    // 5. Date range filter
    if (query.startDate || query.endDate) {
      const dateFilter: any = {};
      if (query.startDate) dateFilter.gte = query.startDate;
      if (query.endDate) dateFilter.lte = query.endDate;

      filter.push({
        range: {
          createdAt: dateFilter,
        },
      });
    }

    // 6. Tag filter
    if (query.tags && query.tags.length > 0) {
      filter.push({
        terms: {
          'tags.keyword': query.tags,
        },
      });
    }

    // Build final query
    const searchQuery: any = {
      query: {
        bool: {
          filter,
        },
      },
      sort: this.buildSortOptions(query.sortBy, query.sortOrder),
      highlight: {
        fields: {
          fileName: {},
          description: {},
          tags: {},
        },
      },
    };

    if (should.length > 0) {
      searchQuery.query.bool.should = should;
      searchQuery.query.bool.minimum_should_match = 1;
    }

    if (must.length > 0) {
      searchQuery.query.bool.must = must;
    }

    // Add aggregations for faceted search
    searchQuery.aggs = {
      mimeTypes: {
        terms: { field: 'mimeType.keyword' },
      },
      tags: {
        terms: { field: 'tags.keyword', size: 20 },
      },
      sizeBuckets: {
        range: {
          field: 'size',
          ranges: [
            { key: 'small', to: 1000000 }, // < 1MB
            { key: 'medium', from: 1000000, to: 10000000 }, // 1-10MB
            { key: 'large', from: 10000000 }, // > 10MB
          ],
        },
      },
    };

    return searchQuery;
  }

  private buildSortOptions(sortBy?: string, sortOrder?: string): any[] {
    const order = sortOrder === 'asc' ? 'asc' : 'desc';

    switch (sortBy) {
      case 'name':
        return [{ 'fileName.keyword': { order } }];
      case 'size':
        return [{ size: { order } }];
      case 'date':
        return [{ createdAt: { order } }];
      case 'quality':
        return [{ qualityScore: { order } }];
      default:
        return [
          { _score: { order: 'desc' } },
          { createdAt: { order: 'desc' } },
        ];
    }
  }

  private processFacets(aggregations: any): SearchFacets {
    if (!aggregations) return {};

    return {
      mimeTypes:
        aggregations.mimeTypes?.buckets?.map((bucket: any) => ({
          value: bucket.key,
          count: bucket.doc_count,
        })) || [],
      tags:
        aggregations.tags?.buckets?.map((bucket: any) => ({
          value: bucket.key,
          count: bucket.doc_count,
        })) || [],
      sizes:
        aggregations.sizeBuckets?.buckets?.map((bucket: any) => ({
          value: bucket.key,
          count: bucket.doc_count,
        })) || [],
    };
  }

  private buildSearchText(metadata: FileMetadata): string {
    const parts = [
      metadata.fileName,
      metadata.description,
      ...(metadata.tags || []),
    ].filter(Boolean);

    return parts.join(' ').toLowerCase();
  }

  private generateThumbnailUrl(fileId: string, size: string): string {
    const cdnDomain = this.configService.get<string>('CDN_DOMAIN');
    return `https://${cdnDomain}/files/${fileId}/thumbnails/${size}`;
  }

  private initializeVectorClient(): void {
    // Initialize vector database client (Pinecone, Weaviate, or similar)
    // This is a placeholder implementation
    this.vectorClient = {
      upsert: async data => {
        /* Implementation */
      },
      query: async query => ({ matches: [] }),
      delete: async id => {
        /* Implementation */
      },
    } as any;
  }
}
```

## Data Storage Layer

### 1. Multi-tier Storage Strategy

```typescript
@Injectable()
export class ObjectStorageService {
  private readonly logger = new Logger(ObjectStorageService.name);
  private s3Client: AWS.S3;
  private minioClient: MinIO.Client;

  constructor(private readonly configService: ConfigService) {
    this.initializeClients();
  }

  async uploadFile(options: UploadOptions): Promise<UploadResult> {
    try {
      // 1. Determine storage tier based on file characteristics
      const storageTier = this.determineStorageTier(options);

      // 2. Generate storage key with partitioning
      const storageKey = this.generateStorageKey(
        options.fileId,
        options.userId
      );

      // 3. Upload to primary storage
      const primaryResult = await this.uploadToPrimaryStorage({
        ...options,
        storageKey,
        tier: storageTier,
      });

      // 4. Replicate to secondary regions asynchronously
      this.replicateToSecondaryRegions(storageKey, options.buffer, storageTier);

      // 5. Update CDN cache
      await this.invalidateAndWarmCache(storageKey);

      return {
        url: primaryResult.url,
        cdnUrl: this.generateCdnUrl(storageKey),
        storageKey,
        tier: storageTier,
        size: options.buffer.length,
      };
    } catch (error) {
      this.logger.error('File upload failed', error);
      throw new Error(`Upload failed: ${error.message}`);
    }
  }

  private determineStorageTier(options: UploadOptions): StorageTier {
    const size = options.buffer.length;
    const isImage = options.mimeType?.startsWith('image/');

    // Hot tier: Recent uploads, frequently accessed
    if (size < 10 * 1024 * 1024 && isImage) {
      // < 10MB images
      return StorageTier.HOT;
    }

    // Standard tier: Regular files
    if (size < 100 * 1024 * 1024) {
      // < 100MB
      return StorageTier.STANDARD;
    }

    // Cold tier: Large files, archive candidates
    return StorageTier.COLD;
  }

  private generateStorageKey(fileId: string, userId: string): string {
    // Partition by user ID prefix for even distribution
    const partition = userId.substring(0, 2);
    const date = new Date().toISOString().substring(0, 7); // YYYY-MM

    return `files/${partition}/${date}/${fileId}`;
  }

  private async uploadToPrimaryStorage(
    options: EnhancedUploadOptions
  ): Promise<UploadResult> {
    const params: AWS.S3.PutObjectRequest = {
      Bucket: this.getPrimaryBucket(options.tier),
      Key: options.storageKey,
      Body: options.buffer,
      ContentType: options.mimeType,
      Metadata: {
        userId: options.userId,
        originalName: options.originalName || '',
        uploadTime: new Date().toISOString(),
        tier: options.tier,
      },
      StorageClass: this.getS3StorageClass(options.tier),
      ServerSideEncryption: 'AES256',
    };

    const result = await this.s3Client.upload(params).promise();

    return {
      url: result.Location,
      etag: result.ETag,
      versionId: result.VersionId,
    };
  }

  private async replicateToSecondaryRegions(
    storageKey: string,
    buffer: Buffer,
    tier: StorageTier
  ): Promise<void> {
    const secondaryRegions = this.configService.get<string[]>(
      'SECONDARY_REGIONS',
      []
    );

    const replicationPromises = secondaryRegions.map(async region => {
      try {
        const regionalClient = this.getRegionalClient(region);
        await regionalClient
          .upload({
            Bucket: this.getRegionalBucket(region, tier),
            Key: storageKey,
            Body: buffer,
            StorageClass: this.getS3StorageClass(tier),
          })
          .promise();

        this.logger.log(`File replicated to ${region}: ${storageKey}`);
      } catch (error) {
        this.logger.error(`Replication failed for ${region}`, error);
        // Don't fail the main upload for replication errors
      }
    });

    // Fire and forget
    Promise.all(replicationPromises);
  }

  private getPrimaryBucket(tier: StorageTier): string {
    const buckets = {
      [StorageTier.HOT]: this.configService.get<string>('S3_HOT_BUCKET'),
      [StorageTier.STANDARD]:
        this.configService.get<string>('S3_STANDARD_BUCKET'),
      [StorageTier.COLD]: this.configService.get<string>('S3_COLD_BUCKET'),
    };

    return buckets[tier];
  }

  private getS3StorageClass(tier: StorageTier): string {
    const classes = {
      [StorageTier.HOT]: 'STANDARD',
      [StorageTier.STANDARD]: 'STANDARD_IA',
      [StorageTier.COLD]: 'GLACIER_IR',
    };

    return classes[tier];
  }
}
```

This comprehensive architecture document provides the technical foundation for
building a robust, scalable Storage Service that can handle enterprise-level
file management, intelligent content processing, and global content delivery
while maintaining optimal performance, security, and cost efficiency.

The architecture follows cloud-native principles with:

- **Multi-tier storage** for cost optimization
- **Event-driven processing** for scalability
- **Global CDN integration** for performance
- **AI-powered optimization** for quality
- **Vector search capabilities** for discovery
- **Comprehensive security** throughout all layers

The next step would be to create the API specification document to complete the
Storage Service documentation.
