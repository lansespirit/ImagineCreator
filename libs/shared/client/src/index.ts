// Shared client types and enums for ImagineCreator

// Image generation models
export enum OpenAIModel {
  DALL_E_2 = 'dall-e-2',
  DALL_E_3 = 'dall-e-3',
}

// Image generation parameters
export enum ImageSize {
  SMALL = '256x256',
  MEDIUM = '512x512',
  LARGE = '1024x1024',
  HD = '1792x1024',
  WIDE = '1024x1792',
}

export enum ImageQuality {
  STANDARD = 'standard',
  HD = 'hd',
}

export enum ImageStyle {
  VIVID = 'vivid',
  NATURAL = 'natural',
}

// Generation request/response types
export interface GenerateImageRequest {
  prompt: string;
  model?: OpenAIModel;
  size?: ImageSize;
  quality?: ImageQuality;
  style?: ImageStyle;
  n?: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  model: string;
  size: string;
  createdAt: Date;
  userId?: string;
  metadata?: Record<string, any>;
}

// Template types
export interface Template {
  id: string;
  name: string;
  description?: string;
  prompt: string;
  category?: string;
  tags?: string[];
  defaultParams?: {
    model?: OpenAIModel;
    size?: ImageSize;
    quality?: ImageQuality;
    style?: ImageStyle;
  };
  isPublic?: boolean;
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// User types
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Gallery filters
export interface GalleryFilters {
  userId?: string;
  model?: OpenAIModel;
  size?: ImageSize;
  startDate?: Date;
  endDate?: Date;
  search?: string;
}

// Export all types
export * from './types';
export * from './utils';