// Additional type definitions

export interface CreateTemplateDto {
  name: string;
  description?: string;
  prompt: string;
  category?: string;
  tags?: string[];
  defaultParams?: Record<string, any>;
  isPublic?: boolean;
}

export interface UpdateTemplateDto extends Partial<CreateTemplateDto> {}

export interface CreateUserDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  user: User;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface GenerationJob {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  prompt: string;
  result?: GeneratedImage;
  error?: string;
  createdAt: Date;
  completedAt?: Date;
}