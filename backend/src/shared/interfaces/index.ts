// User management interfaces
export * from './user.interface';

// Analytics system interfaces
export * from './analytics.interfaces';

// Pagination and sorting options interface
export interface PaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface ImageGenerationRequest {
  prompt: string;
  style?: string;
  width?: number;
  height?: number;
  userId: string;
}
