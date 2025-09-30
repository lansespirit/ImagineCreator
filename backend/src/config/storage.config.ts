import { registerAs } from '@nestjs/config';

export interface StorageConfigInterface {
  provider: 'local' | 's3' | 'gcs' | 'azure';
  local?: {
    uploadPath: string;
    publicPath: string;
    maxFileSize: number;
    allowedTypes: string[];
    enableCompression: boolean;
    compressionQuality: number;
  };
  s3?: {
    region: string;
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
    endpoint?: string;
    forcePathStyle?: boolean;
    signedUrlExpiry: number;
    enableCdn: boolean;
    cdnDomain?: string;
  };
  gcs?: {
    projectId: string;
    bucket: string;
    keyFilename?: string;
    clientEmail?: string;
    privateKey?: string;
  };
  azure?: {
    accountName: string;
    accountKey: string;
    containerName: string;
    endpoint?: string;
  };
  options: {
    maxFileSize: number;
    allowedImageTypes: string[];
    allowedVideoTypes: string[];
    allowedDocumentTypes: string[];
    enableThumbnails: boolean;
    thumbnailSizes: Array<{ width: number; height: number; quality?: number }>;
    enableWatermark: boolean;
    watermarkText?: string;
    watermarkOpacity: number;
  };
}

export const storageConfig = registerAs('storage', (): StorageConfigInterface => {
  const provider = (process.env.STORAGE_PROVIDER || 'local') as StorageConfigInterface['provider'];
  
  const config: StorageConfigInterface = {
    provider,
    
    options: {
      maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
      allowedImageTypes: process.env.ALLOWED_IMAGE_TYPES?.split(',') || [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'image/gif',
        'image/svg+xml',
      ],
      allowedVideoTypes: process.env.ALLOWED_VIDEO_TYPES?.split(',') || [
        'video/mp4',
        'video/webm',
        'video/avi',
        'video/mov',
      ],
      allowedDocumentTypes: process.env.ALLOWED_DOCUMENT_TYPES?.split(',') || [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ],
      enableThumbnails: process.env.ENABLE_THUMBNAILS !== 'false',
      thumbnailSizes: [
        { width: 150, height: 150, quality: 80 }, // Small thumbnail
        { width: 300, height: 300, quality: 85 }, // Medium thumbnail
        { width: 600, height: 600, quality: 90 }, // Large thumbnail
      ],
      enableWatermark: process.env.ENABLE_WATERMARK === 'true',
      watermarkText: process.env.WATERMARK_TEXT || 'ImagineCreator',
      watermarkOpacity: parseFloat(process.env.WATERMARK_OPACITY || '0.3'),
    },
  };

  // Provider-specific configuration
  switch (provider) {
    case 'local':
      config.local = {
        uploadPath: process.env.LOCAL_UPLOAD_PATH || './uploads',
        publicPath: process.env.LOCAL_PUBLIC_PATH || '/files',
        maxFileSize: parseInt(process.env.LOCAL_MAX_FILE_SIZE || String(config.options.maxFileSize), 10),
        allowedTypes: [
          ...config.options.allowedImageTypes,
          ...config.options.allowedVideoTypes,
          ...config.options.allowedDocumentTypes,
        ],
        enableCompression: process.env.LOCAL_ENABLE_COMPRESSION !== 'false',
        compressionQuality: parseInt(process.env.LOCAL_COMPRESSION_QUALITY || '85', 10),
      };
      break;
      
    case 's3':
      config.s3 = {
        region: process.env.S3_REGION || 'us-east-1',
        bucket: process.env.S3_BUCKET || '',
        accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        endpoint: process.env.S3_ENDPOINT,
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
        signedUrlExpiry: parseInt(process.env.S3_SIGNED_URL_EXPIRY || '3600', 10), // 1 hour
        enableCdn: process.env.S3_ENABLE_CDN === 'true',
        cdnDomain: process.env.S3_CDN_DOMAIN,
      };
      break;
      
    case 'gcs':
      config.gcs = {
        projectId: process.env.GCS_PROJECT_ID || '',
        bucket: process.env.GCS_BUCKET || '',
        keyFilename: process.env.GCS_KEY_FILENAME,
        clientEmail: process.env.GCS_CLIENT_EMAIL,
        privateKey: process.env.GCS_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      };
      break;
      
    case 'azure':
      config.azure = {
        accountName: process.env.AZURE_STORAGE_ACCOUNT_NAME || '',
        accountKey: process.env.AZURE_STORAGE_ACCOUNT_KEY || '',
        containerName: process.env.AZURE_STORAGE_CONTAINER_NAME || '',
        endpoint: process.env.AZURE_STORAGE_ENDPOINT,
      };
      break;
  }

  // Validate required configuration based on provider
  if (process.env.NODE_ENV === 'production') {
    switch (provider) {
      case 's3':
        if (!config.s3?.bucket || !config.s3?.accessKeyId || !config.s3?.secretAccessKey) {
          throw new Error('S3 configuration is incomplete for production');
        }
        break;
      case 'gcs':
        if (!config.gcs?.projectId || !config.gcs?.bucket) {
          throw new Error('Google Cloud Storage configuration is incomplete for production');
        }
        if (!config.gcs?.keyFilename && (!config.gcs?.clientEmail || !config.gcs?.privateKey)) {
          throw new Error('GCS authentication credentials are required for production');
        }
        break;
      case 'azure':
        if (!config.azure?.accountName || !config.azure?.accountKey || !config.azure?.containerName) {
          throw new Error('Azure Storage configuration is incomplete for production');
        }
        break;
    }
  }

  return config;
});