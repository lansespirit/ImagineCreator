import { Injectable } from '@nestjs/common';
import { OpenAIService } from './openai.service';
import { ImageGenerationJob } from '../interfaces/image-generation.interface';

@Injectable()
export class AIAgentService {
  private readonly jobs = new Map<string, ImageGenerationJob>();

  constructor(private readonly openaiService: OpenAIService) {}

  /**
   * Get job status
   */
  async getJobStatus(jobId: string): Promise<ImageGenerationJob | null> {
    return this.jobs.get(jobId) || null;
  }

  /**
   * Get all jobs for a user
   */
  async getUserJobs(userId: string): Promise<ImageGenerationJob[]> {
    return Array.from(this.jobs.values()).filter(job => job.userId === userId);
  }

  /**
   * Cancel a job
   */
  async cancelJob(jobId: string): Promise<boolean> {
    const job = this.jobs.get(jobId);
    if (!job) return false;

    if (job.status === 'pending' || job.status === 'processing') {
      job.status = 'failed';
      job.error = {
        code: 'CANCELLED',
        message: 'Job was cancelled by user',
      };
      job.updatedAt = new Date();
      return true;
    }

    return false;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string; openai: boolean; protocol: boolean }> {
    const openaiHealthy = await this.openaiService.healthCheck();
    const protocolHealthy = true; // Simple implementation for now

    return {
      status: openaiHealthy && protocolHealthy ? 'healthy' : 'unhealthy',
      openai: openaiHealthy,
      protocol: protocolHealthy,
    };
  }

  /**
   * Create a new job
   */
  async createJob(userId: string, request: any): Promise<ImageGenerationJob> {
    const jobId = this.generateJobId();
    const job: ImageGenerationJob = {
      id: jobId,
      userId,
      request,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.jobs.set(jobId, job);
    return job;
  }

  /**
   * Update job status
   */
  async updateJobStatus(
    jobId: string,
    status: ImageGenerationJob['status'],
    response?: any,
    error?: any
  ): Promise<void> {
    const job = this.jobs.get(jobId);
    if (!job) return;

    job.status = status;
    job.updatedAt = new Date();

    if (response) {
      job.response = response;
    }

    if (error) {
      job.error = error;
    }

    if (status === 'completed' || status === 'failed') {
      job.completedAt = new Date();
    }
  }

  private generateJobId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
