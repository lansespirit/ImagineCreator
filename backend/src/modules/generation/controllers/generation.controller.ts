import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { GenerationService } from '../services/generation.service';
import { GenerateImageDto } from '../dto/generate-image.dto';
import { JwtAuthGuard } from '../../users/guards/jwt-auth.guard';

@ApiTags('generation')
@Controller('generation')
@UseGuards(JwtAuthGuard)
export class GenerationController {
  constructor(private readonly generationService: GenerationService) {}

  @Post('generate')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate a new image' })
  @ApiResponse({ status: 201, description: 'Image generation started' })
  @ApiResponse({ status: 400, description: 'Invalid request parameters' })
  @ApiResponse({ status: 402, description: 'Insufficient credits' })
  async generate(@Body() generateDto: GenerateImageDto, @Request() req: any) {
    try {
      const result = await this.generationService.generateImage({
        ...generateDto,
        userId: req.user.id,
      });
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      throw new HttpException(
        {
          success: false,
          error: error.message || 'Image generation failed',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('history')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user generation history' })
  @ApiResponse({ status: 200, description: 'Generation history retrieved' })
  async getHistory(
    @Request() req: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ) {
    return this.generationService.getUserHistory(req.user.id, { page, limit });
  }

  @Get('task/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get generation task status' })
  @ApiResponse({ status: 200, description: 'Task status retrieved' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async getTaskStatus(@Param('id') taskId: string, @Request() req: any) {
    return this.generationService.getTaskStatus(taskId, req.user.id);
  }

  @Get('image/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get generated image details' })
  @ApiResponse({ status: 200, description: 'Image details retrieved' })
  @ApiResponse({ status: 404, description: 'Image not found' })
  async getImage(@Param('id') imageId: string, @Request() req: any) {
    return this.generationService.getImage(imageId, req.user.id);
  }

  @Post('image/:id/regenerate')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Regenerate an image with same parameters' })
  @ApiResponse({ status: 201, description: 'Regeneration started' })
  @ApiResponse({ status: 404, description: 'Original image not found' })
  async regenerate(@Param('id') imageId: string, @Request() req: any) {
    return this.generationService.regenerateImage(imageId, req.user.id);
  }

  @Post('image/:id/variations')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate variations of an existing image' })
  @ApiResponse({ status: 201, description: 'Variations generation started' })
  @ApiResponse({ status: 404, description: 'Original image not found' })
  async generateVariations(
    @Param('id') imageId: string,
    @Body('count') count: number = 3,
    @Request() req: any,
  ) {
    return this.generationService.generateVariations(imageId, req.user.id, count);
  }

  @Get('stats')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user generation statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved' })
  async getStats(@Request() req: any) {
    return this.generationService.getUserStats(req.user.id);
  }

  @Get('models')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get available AI models' })
  @ApiResponse({ status: 200, description: 'Models list retrieved' })
  async getAvailableModels() {
    return this.generationService.getAvailableModels();
  }

  @Get('styles')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get available image styles' })
  @ApiResponse({ status: 200, description: 'Styles list retrieved' })
  async getAvailableStyles() {
    return this.generationService.getAvailableStyles();
  }
}