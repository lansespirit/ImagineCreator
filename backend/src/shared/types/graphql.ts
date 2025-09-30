/**
 * GraphQL Schema Types for ImagineCreator
 *
 * This file defines the GraphQL schema types that will be used when GraphQL support is added.
 * Currently, the application uses REST APIs, but this provides a blueprint for future GraphQL implementation.
 */

import { ErrorCode, ErrorSeverity, ErrorCategory } from '../../common/enums';

// ============================================================================
// SCALAR TYPES
// ============================================================================

export interface GraphQLScalars {
  ID: string;
  String: string;
  Int: number;
  Float: number;
  Boolean: boolean;
  DateTime: Date;
  Upload: File;
  JSON: Record<string, any>;
}

// ============================================================================
// CORE ENTITIES
// ============================================================================

export interface UserType {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING';
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  emailVerified: boolean;

  // Relations
  generatedImages: GeneratedImageType[];
  likedImages: GeneratedImageType[];
  metrics: UserMetricType[];
  projects: ProjectType[];
}

export interface GeneratedImageType {
  id: string;
  url: string;
  thumbnailUrl?: string;
  prompt: string;
  revisedPrompt?: string;
  negativePrompt?: string;

  // Generation settings
  model: string;
  size: string;
  quality: string;
  style: string;
  steps?: number;
  seed?: number;

  // Metadata
  metadata: Record<string, any>;
  fileSize: number;
  mimeType: string;
  width: number;
  height: number;

  // Engagement
  views: number;
  downloads: number;
  likes: number;
  isPublic: boolean;
  isFeatured: boolean;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;

  // Relations
  user: UserType;
  project?: ProjectType;
  template?: TemplateType;
  variations: GeneratedImageType[];
  parentImage?: GeneratedImageType;
  tags: TagType[];
  comments: CommentType[];
  reports: ReportType[];
}

export interface ProjectType {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  coverImageId?: string;

  createdAt: Date;
  updatedAt: Date;

  // Relations
  user: UserType;
  images: GeneratedImageType[];
  collaborators: UserType[];
  tags: TagType[];
}

export interface TemplateType {
  id: string;
  name: string;
  description: string;
  prompt: string;
  negativePrompt?: string;
  category: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

  // Settings
  defaultModel: string;
  defaultSize: string;
  defaultQuality: string;
  defaultStyle: string;
  suggestedSteps?: number;

  // Engagement
  uses: number;
  rating: number;
  isOfficial: boolean;
  isFeatured: boolean;

  createdAt: Date;
  updatedAt: Date;

  // Relations
  author: UserType;
  images: GeneratedImageType[];
  tags: TagType[];
  reviews: TemplateReviewType[];
}

export interface TagType {
  id: string;
  name: string;
  slug: string;
  color?: string;
  description?: string;
  category: string;

  // Relations
  images: GeneratedImageType[];
  templates: TemplateType[];
  projects: ProjectType[];
}

// ============================================================================
// ENGAGEMENT ENTITIES
// ============================================================================

export interface CommentType {
  id: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  user: UserType;
  image: GeneratedImageType;
  parentComment?: CommentType;
  replies: CommentType[];
}

export interface TemplateReviewType {
  id: string;
  rating: number;
  comment?: string;
  createdAt: Date;

  // Relations
  user: UserType;
  template: TemplateType;
}

export interface ReportType {
  id: string;
  reason: string;
  description?: string;
  status: 'PENDING' | 'REVIEWING' | 'RESOLVED' | 'DISMISSED';
  createdAt: Date;
  resolvedAt?: Date;

  // Relations
  reporter: UserType;
  moderator?: UserType;
  image?: GeneratedImageType;
  comment?: CommentType;
}

// ============================================================================
// METRICS AND ANALYTICS
// ============================================================================

export interface UserMetricType {
  id: string;
  type: string;
  category: string;
  action: string;
  value: number;
  metadata?: Record<string, any>;
  timestamp: Date;

  // Relations
  user?: UserType;
}

export interface SystemMetricType {
  id: string;
  type: string;
  category: string;
  value: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// ============================================================================
// INPUT TYPES
// ============================================================================

export interface CreateImageInput {
  prompt: string;
  negativePrompt?: string;
  model?: string;
  size?: string;
  quality?: string;
  style?: string;
  steps?: number;
  seed?: number;
  projectId?: string;
  templateId?: string;
  isPublic?: boolean;
  tags?: string[];
}

export interface UpdateImageInput {
  id: string;
  prompt?: string;
  negativePrompt?: string;
  isPublic?: boolean;
  tags?: string[];
  projectId?: string;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
  isPublic?: boolean;
  tags?: string[];
}

export interface UpdateProjectInput {
  id: string;
  name?: string;
  description?: string;
  isPublic?: boolean;
  coverImageId?: string;
  tags?: string[];
}

export interface CreateTemplateInput {
  name: string;
  description: string;
  prompt: string;
  negativePrompt?: string;
  category: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  defaultModel?: string;
  defaultSize?: string;
  defaultQuality?: string;
  defaultStyle?: string;
  suggestedSteps?: number;
  tags?: string[];
}

// ============================================================================
// FILTER AND PAGINATION TYPES
// ============================================================================

export interface PaginationInput {
  first?: number;
  after?: string;
  last?: number;
  before?: string;
}

export interface ImageFiltersInput {
  userId?: string;
  projectId?: string;
  templateId?: string;
  model?: string;
  style?: string;
  quality?: string;
  isPublic?: boolean;
  isFeatured?: boolean;
  tags?: string[];
  createdAfter?: Date;
  createdBefore?: Date;
  search?: string;
}

export interface TemplateFiltersInput {
  authorId?: string;
  category?: string;
  difficulty?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  isOfficial?: boolean;
  isFeatured?: boolean;
  tags?: string[];
  search?: string;
  minRating?: number;
}

export interface UserFiltersInput {
  role?: 'USER' | 'ADMIN' | 'MODERATOR';
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING';
  emailVerified?: boolean;
  createdAfter?: Date;
  createdBefore?: Date;
  search?: string;
}

export interface SortInput {
  field: string;
  direction: 'ASC' | 'DESC';
}

// ============================================================================
// CONNECTION TYPES (for Relay-style pagination)
// ============================================================================

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor?: string;
  endCursor?: string;
}

export interface Edge<T> {
  node: T;
  cursor: string;
}

export interface Connection<T> {
  edges: Edge<T>[];
  pageInfo: PageInfo;
  totalCount: number;
}

export interface ImageConnection extends Connection<GeneratedImageType> {}
export interface UserConnection extends Connection<UserType> {}
export interface ProjectConnection extends Connection<ProjectType> {}
export interface TemplateConnection extends Connection<TemplateType> {}
export interface CommentConnection extends Connection<CommentType> {}

// ============================================================================
// MUTATION RESPONSE TYPES
// ============================================================================

export interface MutationResponse {
  success: boolean;
  message?: string;
  errors?: GraphQLError[];
}

export interface CreateImageResponse extends MutationResponse {
  image?: GeneratedImageType;
}

export interface UpdateImageResponse extends MutationResponse {
  image?: GeneratedImageType;
}

export interface CreateProjectResponse extends MutationResponse {
  project?: ProjectType;
}

export interface UpdateProjectResponse extends MutationResponse {
  project?: ProjectType;
}

export interface CreateTemplateResponse extends MutationResponse {
  template?: TemplateType;
}

export interface DeleteResponse extends MutationResponse {
  deletedId?: string;
}

// ============================================================================
// ERROR TYPES
// ============================================================================

export interface GraphQLError {
  message: string;
  code: ErrorCode;
  category: ErrorCategory;
  severity: ErrorSeverity;
  path?: Array<string | number>;
  locations?: Array<{
    line: number;
    column: number;
  }>;
  extensions?: Record<string, any>;
}

// ============================================================================
// SUBSCRIPTION TYPES
// ============================================================================

export interface ImageGenerationProgress {
  jobId: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress: number;
  estimatedTimeRemaining?: number;
  image?: GeneratedImageType;
  error?: GraphQLError;
}

export interface RealTimeNotification {
  id: string;
  type: 'LIKE' | 'COMMENT' | 'FOLLOW' | 'FEATURE' | 'SYSTEM';
  title: string;
  message: string;
  data?: Record<string, any>;
  createdAt: Date;
  user: UserType;
}

// ============================================================================
// QUERY ROOT TYPE STRUCTURE
// ============================================================================

export interface QueryType {
  // User queries
  me(): UserType | null;
  user(id: string): UserType | null;
  users(
    filters?: UserFiltersInput,
    pagination?: PaginationInput,
    sort?: SortInput[]
  ): UserConnection;

  // Image queries
  image(id: string): GeneratedImageType | null;
  images(
    filters?: ImageFiltersInput,
    pagination?: PaginationInput,
    sort?: SortInput[]
  ): ImageConnection;
  myImages(pagination?: PaginationInput, sort?: SortInput[]): ImageConnection;
  featuredImages(limit?: number): GeneratedImageType[];

  // Project queries
  project(id: string): ProjectType | null;
  projects(
    filters?: { userId?: string; isPublic?: boolean },
    pagination?: PaginationInput
  ): ProjectConnection;
  myProjects(pagination?: PaginationInput): ProjectConnection;

  // Template queries
  template(id: string): TemplateType | null;
  templates(
    filters?: TemplateFiltersInput,
    pagination?: PaginationInput,
    sort?: SortInput[]
  ): TemplateConnection;
  featuredTemplates(limit?: number): TemplateType[];
  templateCategories(): string[];

  // Search
  search(query: string, type?: 'IMAGES' | 'TEMPLATES' | 'USERS' | 'PROJECTS'): SearchResult[];

  // Analytics (admin only)
  systemMetrics(period: string, filters?: Record<string, any>): SystemMetricType[];
  userMetrics(userId: string, period: string): UserMetricType[];
}

// ============================================================================
// MUTATION ROOT TYPE STRUCTURE
// ============================================================================

export interface MutationType {
  // Authentication
  register(input: {
    email: string;
    password: string;
    username: string;
    firstName: string;
    lastName: string;
  }): MutationResponse;
  login(input: { email: string; password: string }): { user: UserType; token: string } | null;
  logout(): MutationResponse;

  // Image generation and management
  generateImage(input: CreateImageInput): CreateImageResponse;
  updateImage(input: UpdateImageInput): UpdateImageResponse;
  deleteImage(id: string): DeleteResponse;
  likeImage(id: string): MutationResponse;
  unlikeImage(id: string): MutationResponse;

  // Project management
  createProject(input: CreateProjectInput): CreateProjectResponse;
  updateProject(input: UpdateProjectInput): UpdateProjectResponse;
  deleteProject(id: string): DeleteResponse;

  // Template management
  createTemplate(input: CreateTemplateInput): CreateTemplateResponse;
  updateTemplate(input: { id: string } & Partial<CreateTemplateInput>): CreateTemplateResponse;
  deleteTemplate(id: string): DeleteResponse;
  rateTemplate(templateId: string, rating: number, comment?: string): MutationResponse;

  // Comments
  addComment(imageId: string, content: string, parentId?: string): CommentType;
  updateComment(id: string, content: string): CommentType;
  deleteComment(id: string): DeleteResponse;

  // Reporting
  reportContent(
    type: 'IMAGE' | 'COMMENT',
    id: string,
    reason: string,
    description?: string
  ): MutationResponse;
}

// ============================================================================
// SUBSCRIPTION ROOT TYPE STRUCTURE
// ============================================================================

export interface SubscriptionType {
  // Image generation progress
  imageGenerationProgress(jobId: string): ImageGenerationProgress;

  // Real-time notifications
  notifications(userId: string): RealTimeNotification;

  // Live updates
  imageUpdates(imageId: string): GeneratedImageType;
  projectUpdates(projectId: string): ProjectType;

  // System updates
  systemAnnouncements(): RealTimeNotification;
}

// ============================================================================
// SEARCH RESULT TYPES
// ============================================================================

export interface SearchResult {
  type: 'IMAGE' | 'TEMPLATE' | 'USER' | 'PROJECT';
  item: GeneratedImageType | TemplateType | UserType | ProjectType;
  relevance: number;
  highlights?: string[];
}

// ============================================================================
// FUTURE GRAPHQL IMPLEMENTATION NOTES
// ============================================================================

/**
 * Implementation Notes for Future GraphQL Integration:
 *
 * 1. Use Apollo Server with TypeScript code-first approach
 * 2. Implement DataLoader pattern for efficient N+1 query resolution
 * 3. Add rate limiting and query complexity analysis
 * 4. Implement proper authentication and authorization directives
 * 5. Use GraphQL subscriptions with Redis for real-time features
 * 6. Implement file upload using graphql-upload
 * 7. Add query caching with Redis
 * 8. Implement federation for microservices architecture
 * 9. Add GraphQL playground for development
 * 10. Implement proper error handling and logging
 */
