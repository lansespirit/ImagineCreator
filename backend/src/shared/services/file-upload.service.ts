import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as path from 'path';
import * as fs from 'fs/promises';
import * as crypto from 'crypto';

interface FileUploadOptions {
  destination?: string;
  filename?: string;
  maxSize?: number;
  allowedTypes?: string[];
  generateThumbnail?: boolean;
}

interface UploadedFile {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
  thumbnailUrl?: string;
}

@Injectable()
export class FileUploadService {
  private readonly logger = new Logger(FileUploadService.name);
  private readonly uploadConfig: {
    provider: 'local' | 's3';
    maxFileSize: number;
    allowedImageTypes: string[];
    uploadPath: string;
    publicUrl: string;
  };

  constructor(private readonly configService: ConfigService) {
    this.uploadConfig = {
      provider: this.configService.get('STORAGE_PROVIDER', 'local') as 'local' | 's3',
      maxFileSize: this.configService.get('MAX_FILE_SIZE', 10 * 1024 * 1024),
      allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      uploadPath: this.configService.get('LOCAL_UPLOAD_PATH', './uploads'),
      publicUrl: this.configService.get('PUBLIC_FILE_URL', '/files'),
    };

    // Ensure upload directory exists
    this.ensureUploadDirectory();
  }

  /**
   * Upload a single file
   */
  async uploadFile(
    file: Express.Multer.File,
    options: FileUploadOptions = {},
  ): Promise<UploadedFile> {
    // Validate file
    this.validateFile(file, options);

    // Generate unique filename
    const filename = options.filename || this.generateFilename(file.originalname);
    const destination = options.destination || 'general';

    switch (this.uploadConfig.provider) {
      case 'local':
        return await this.uploadToLocal(file, filename, destination, options);
      case 's3':
        return await this.uploadToS3(file, filename, destination, options);
      default:
        throw new Error(`Unsupported storage provider: ${this.uploadConfig.provider}`);
    }
  }

  /**
   * Upload multiple files
   */
  async uploadMultipleFiles(
    files: Express.Multer.File[],
    options: FileUploadOptions = {},
  ): Promise<UploadedFile[]> {
    const uploadPromises = files.map(file => this.uploadFile(file, options));
    return Promise.all(uploadPromises);
  }

  /**
   * Delete a file
   */
  async deleteFile(filepath: string): Promise<boolean> {
    try {
      switch (this.uploadConfig.provider) {
        case 'local':
          return await this.deleteFromLocal(filepath);
        case 's3':
          return await this.deleteFromS3(filepath);
        default:
          return false;
      }
    } catch (error) {
      this.logger.error(`Failed to delete file: ${filepath}`, error);
      return false;
    }
  }

  /**
   * Get file info
   */
  async getFileInfo(filepath: string): Promise<{
    exists: boolean;
    size?: number;
    mimeType?: string;
    lastModified?: Date;
  }> {
    try {
      switch (this.uploadConfig.provider) {
        case 'local':
          return await this.getLocalFileInfo(filepath);
        case 's3':
          return await this.getS3FileInfo(filepath);
        default:
          return { exists: false };
      }
    } catch (error) {
      this.logger.error(`Failed to get file info: ${filepath}`, error);
      return { exists: false };
    }
  }

  /**
   * Generate presigned URL for direct upload (S3 only)
   */
  async generatePresignedUrl(
    filename: string,
    contentType: string,
    expiresIn: number = 3600,
  ): Promise<string | null> {
    if (this.uploadConfig.provider !== 's3') {
      return null;
    }

    // TODO: Implement S3 presigned URL generation
    this.logger.debug('S3 presigned URLs not yet implemented');
    return null;
  }

  /**
   * Validate uploaded file
   */
  private validateFile(file: Express.Multer.File, options: FileUploadOptions): void {
    const maxSize = options.maxSize || this.uploadConfig.maxFileSize;
    const allowedTypes = options.allowedTypes || this.uploadConfig.allowedImageTypes;

    if (file.size > maxSize) {
      throw new BadRequestException(
        `File too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB`,
      );
    }

    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`,
      );
    }
  }

  /**
   * Generate unique filename
   */
  private generateFilename(originalName: string): string {
    const ext = path.extname(originalName);
    const name = path.basename(originalName, ext);
    const hash = crypto.randomBytes(8).toString('hex');
    const timestamp = Date.now();
    
    return `${name}-${timestamp}-${hash}${ext}`;
  }

  /**
   * Ensure upload directory exists
   */
  private async ensureUploadDirectory(): Promise<void> {
    if (this.uploadConfig.provider === 'local') {
      try {
        await fs.access(this.uploadConfig.uploadPath);
      } catch {
        await fs.mkdir(this.uploadConfig.uploadPath, { recursive: true });
        this.logger.log(`Created upload directory: ${this.uploadConfig.uploadPath}`);
      }
    }
  }

  /**
   * Upload to local filesystem
   */
  private async uploadToLocal(
    file: Express.Multer.File,
    filename: string,
    destination: string,
    options: FileUploadOptions,
  ): Promise<UploadedFile> {
    const destDir = path.join(this.uploadConfig.uploadPath, destination);
    await fs.mkdir(destDir, { recursive: true });

    const filepath = path.join(destDir, filename);
    await fs.writeFile(filepath, file.buffer);

    this.logger.log(`File uploaded: ${filepath}`);

    return {
      filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      path: filepath,
      url: `${this.uploadConfig.publicUrl}/${destination}/${filename}`,
    };
  }

  /**
   * Upload to S3 (placeholder)
   */
  private async uploadToS3(
    file: Express.Multer.File,
    filename: string,
    destination: string,
    options: FileUploadOptions,
  ): Promise<UploadedFile> {
    // TODO: Implement S3 upload
    throw new Error('S3 upload not yet implemented');
  }

  /**
   * Delete from local filesystem
   */
  private async deleteFromLocal(filepath: string): Promise<boolean> {
    try {
      await fs.unlink(filepath);
      this.logger.log(`File deleted: ${filepath}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to delete local file: ${filepath}`, error);
      return false;
    }
  }

  /**
   * Delete from S3 (placeholder)
   */
  private async deleteFromS3(filepath: string): Promise<boolean> {
    // TODO: Implement S3 deletion
    this.logger.debug('S3 file deletion not yet implemented');
    return false;
  }

  /**
   * Get local file info
   */
  private async getLocalFileInfo(filepath: string): Promise<{
    exists: boolean;
    size?: number;
    lastModified?: Date;
  }> {
    try {
      const stats = await fs.stat(filepath);
      return {
        exists: true,
        size: stats.size,
        lastModified: stats.mtime,
      };
    } catch {
      return { exists: false };
    }
  }

  /**
   * Get S3 file info (placeholder)
   */
  private async getS3FileInfo(filepath: string): Promise<{
    exists: boolean;
    size?: number;
    lastModified?: Date;
  }> {
    // TODO: Implement S3 file info retrieval
    return { exists: false };
  }
}