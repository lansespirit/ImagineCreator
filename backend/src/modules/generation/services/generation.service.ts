import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GeneratedImage } from '../../../database/entities/content/generated-image.entity';
import { GenerationTask } from '../../../database/entities/generation/generation-task.entity';
import { GenerateImageDto } from '../dto/generate-image.dto';
import { OpenAIProvider } from '../../../generation/providers/openai.provider';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GenerationService {
  constructor(
    @InjectRepository(GeneratedImage)
    private imageRepository: Repository<GeneratedImage>,
    @InjectRepository(GenerationTask)
    private taskRepository: Repository<GenerationTask>,
    private openAIProvider: OpenAIProvider,
    private configService: ConfigService,
  ) {}

  async generateImage(params: GenerateImageDto & { userId: string }) {
    // Create generation task
    const task = this.taskRepository.create({
      userId: params.userId,
      prompt: params.prompt,
      model: params.model || 'dall-e-3',
      parameters: {
        size: params.size,
        quality: params.quality,
        style: params.style,
        n: params.n || 1,
      },
      status: 'pending',
    });

    await this.taskRepository.save(task);

    try {
      // Update task status
      task.status = 'processing';
      await this.taskRepository.save(task);

      // 调用 Provider 生成图片（将 size 解析为 width/height）
      const [width, height] = (params.size || '1024x1024')
        .split('x')
        .map((v) => parseInt(v, 10));

      const result = await this.openAIProvider.generate({
        prompt: params.prompt,
        width: isFinite(width) ? width : 1024,
        height: isFinite(height) ? height : 1024,
        count: params.n ?? 1,
        quality: params.quality === 'hd' ? 'hd' : 'standard',
        // 其余可选字段使用 provider 内部默认
      } as any);

      // Save generated images
      const images = await Promise.all(
        result.images.map(async (imageData) => {
          const image = this.imageRepository.create({
            userId: params.userId,
            taskId: task.id,
            prompt: params.prompt,
            imageUrl: imageData.url,
            model: params.model || (result.model as any) || 'gpt-image-1',
            size: params.size || `${width}x${height}`,
            quality: params.quality || 'standard',
            style: params.style || 'vivid',
            metadata: imageData.metadata,
          });
          return this.imageRepository.save(image);
        }),
      );

      // Update task status
      task.status = 'completed';
      task.completedAt = new Date();
      task.resultCount = images.length;
      await this.taskRepository.save(task);

      return {
        taskId: task.id,
        images,
        status: 'completed',
      };
    } catch (error: any) {
      // Update task with error
      task.status = 'failed';
      task.error = error.message;
      task.completedAt = new Date();
      await this.taskRepository.save(task);

      throw new BadRequestException(`Generation failed: ${error.message}`);
    }
  }

  async getUserHistory(userId: string, options: { page: number; limit: number }) {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [images, total] = await this.imageRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      items: images,
      total,
      page,
      pageSize: limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getTaskStatus(taskId: string, userId: string) {
    const task = await this.taskRepository.findOne({
      where: { id: taskId, userId },
      relations: ['images'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async getImage(imageId: string, userId: string) {
    const image = await this.imageRepository.findOne({
      where: { id: imageId, userId },
    });

    if (!image) {
      throw new NotFoundException('Image not found');
    }

    return image;
  }

  async regenerateImage(imageId: string, userId: string) {
    const originalImage = await this.imageRepository.findOne({
      where: { id: imageId, userId },
    });

    if (!originalImage) {
      throw new NotFoundException('Original image not found');
    }

    return this.generateImage({
      prompt: originalImage.prompt,
      model: originalImage.model as any,
      size: originalImage.size as any,
      quality: originalImage.quality as any,
      style: originalImage.style as any,
      userId,
    });
  }

  async generateVariations(imageId: string, userId: string, count: number = 3) {
    const originalImage = await this.imageRepository.findOne({
      where: { id: imageId, userId },
    });

    if (!originalImage) {
      throw new NotFoundException('Original image not found');
    }

    if (count < 1 || count > 10) {
      throw new BadRequestException('Variation count must be between 1 and 10');
    }

    // Generate variations with slightly modified prompts
    const variations = [];
    const modifiers = [
      'different perspective',
      'alternative style',
      'varied composition',
      'unique interpretation',
      'creative variation',
    ];

    for (let i = 0; i < Math.min(count, modifiers.length); i++) {
      const modifiedPrompt = `${originalImage.prompt}, ${modifiers[i]}`;
      const variation = await this.generateImage({
        prompt: modifiedPrompt,
        model: originalImage.model as any,
        size: originalImage.size as any,
        quality: originalImage.quality as any,
        style: originalImage.style as any,
        userId,
      });
      variations.push(variation);
    }

    return {
      original: originalImage,
      variations,
    };
  }

  async getUserStats(userId: string) {
    const totalImages = await this.imageRepository.count({ where: { userId } });
    const totalTasks = await this.taskRepository.count({ where: { userId } });
    const successfulTasks = await this.taskRepository.count({
      where: { userId, status: 'completed' },
    });
    const failedTasks = await this.taskRepository.count({
      where: { userId, status: 'failed' },
    });

    // Get model usage statistics
    const modelStats = await this.imageRepository
      .createQueryBuilder('image')
      .select('image.model', 'model')
      .addSelect('COUNT(*)', 'count')
      .where('image.userId = :userId', { userId })
      .groupBy('image.model')
      .getRawMany();

    return {
      totalImages,
      totalTasks,
      successfulTasks,
      failedTasks,
      successRate: totalTasks > 0 ? (successfulTasks / totalTasks) * 100 : 0,
      modelUsage: modelStats,
    };
  }

  async getAvailableModels() {
    return [
      {
        id: 'dall-e-3',
        name: 'DALL-E 3',
        description: 'Latest OpenAI image generation model with highest quality',
        maxPromptLength: 4000,
        supportedSizes: ['1024x1024', '1792x1024', '1024x1792'],
        supportedStyles: ['vivid', 'natural'],
        supportedQuality: ['standard', 'hd'],
      },
      {
        id: 'dall-e-2',
        name: 'DALL-E 2',
        description: 'Previous generation OpenAI model, faster and cheaper',
        maxPromptLength: 1000,
        supportedSizes: ['256x256', '512x512', '1024x1024'],
        supportedStyles: ['vivid'],
        supportedQuality: ['standard'],
      },
    ];
  }

  async getAvailableStyles() {
    return [
      {
        id: 'vivid',
        name: 'Vivid',
        description: 'Hyper-real and dramatic images',
      },
      {
        id: 'natural',
        name: 'Natural',
        description: 'More natural, less hyper-real looking images',
      },
    ];
  }
}
