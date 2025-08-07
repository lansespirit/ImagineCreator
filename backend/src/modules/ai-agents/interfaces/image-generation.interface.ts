export interface ImageGenerationRequest {
  /** The text prompt to generate image from */
  prompt: string;

  /** The model to use for generation */
  model?: 'dall-e-2' | 'dall-e-3';

  /** The size of the generated image */
  size?: '256x256' | '512x512' | '1024x1024' | '1792x1024' | '1024x1792';

  /** The quality of the generated image (DALL-E 3 only) */
  quality?: 'standard' | 'hd';

  /** The style of the generated image (DALL-E 3 only) */
  style?: 'vivid' | 'natural';

  /** Number of images to generate */
  n?: number;

  /** Additional metadata */
  metadata?: {
    userId?: string;
    projectId?: string;
    templateId?: string;
    tags?: string[];
  };
}

export interface ImageGenerationResponse {
  /** Whether the generation was successful */
  success: boolean;

  /** The generated image URL (if successful) */
  imageUrl?: string;

  /** The revised prompt used by the model */
  revisedPrompt?: string;

  /** Error information (if unsuccessful) */
  error?: ImageGenerationError;

  /** Generation metadata */
  metadata?: {
    model: string;
    size: string;
    quality?: string;
    style?: string;
    type?: 'generation' | 'variation' | 'edit';
    generatedAt: string;
    processingTime?: number;
  };
}

export interface ImageGenerationError {
  /** Error code */
  code: string;

  /** Human-readable error message */
  message: string;

  /** Additional error details */
  details?: any;
}

export interface ImageGenerationJob {
  /** Unique job identifier */
  id: string;

  /** User ID who requested the generation */
  userId: string;

  /** Generation request */
  request: ImageGenerationRequest;

  /** Job status */
  status: 'pending' | 'processing' | 'completed' | 'failed';

  /** Generation response (when completed) */
  response?: ImageGenerationResponse;

  /** Job timestamps */
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;

  /** Error information (if failed) */
  error?: ImageGenerationError;
}

export interface ImageGenerationStats {
  /** Total generations requested */
  totalGenerations: number;

  /** Successful generations */
  successfulGenerations: number;

  /** Failed generations */
  failedGenerations: number;

  /** Average processing time (ms) */
  averageProcessingTime: number;

  /** Most common error codes */
  topErrors: Array<{
    code: string;
    count: number;
  }>;

  /** Usage by model */
  modelUsage: Array<{
    model: string;
    count: number;
  }>;
}
