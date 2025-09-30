import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TemplateService } from '../services/template.service';
import { CreateTemplateDto, UpdateTemplateDto } from '../dto/create-template.dto';
import { JwtAuthGuard } from '../../users/guards/jwt-auth.guard';
import { Public } from '../../../common/decorators/public.decorator';

@ApiTags('templates')
@Controller('templates')
@UseGuards(JwtAuthGuard)
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new template' })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  async create(@Body() createTemplateDto: CreateTemplateDto, @Request() req: any) {
    return this.templateService.create({
      ...createTemplateDto,
      userId: req.user.id,
    });
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all public templates or user templates' })
  @ApiResponse({ status: 200, description: 'Templates retrieved successfully' })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Request() req?: any,
  ) {
    return this.templateService.findAll({
      page: page || 1,
      limit: limit || 20,
      category,
      search,
      userId: req?.user?.id,
    });
  }

  @Get('categories')
  @Public()
  @ApiOperation({ summary: 'Get all template categories' })
  @ApiResponse({ status: 200, description: 'Categories retrieved successfully' })
  async getCategories() {
    return this.templateService.getCategories();
  }

  @Get('my-templates')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user templates' })
  @ApiResponse({ status: 200, description: 'User templates retrieved successfully' })
  async getMyTemplates(@Request() req: any) {
    return this.templateService.findByUser(req.user.id);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get template by ID' })
  @ApiResponse({ status: 200, description: 'Template retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async findOne(@Param('id') id: string, @Request() req?: any) {
    return this.templateService.findOne(id, req?.user?.id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a template' })
  @ApiResponse({ status: 200, description: 'Template updated successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - not the template owner' })
  async update(
    @Param('id') id: string,
    @Body() updateTemplateDto: UpdateTemplateDto,
    @Request() req: any,
  ) {
    return this.templateService.update(id, updateTemplateDto, req.user.id);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a template' })
  @ApiResponse({ status: 200, description: 'Template deleted successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - not the template owner' })
  async remove(@Param('id') id: string, @Request() req: any) {
    return this.templateService.remove(id, req.user.id);
  }

  @Post(':id/duplicate')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Duplicate a template' })
  @ApiResponse({ status: 201, description: 'Template duplicated successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async duplicate(@Param('id') id: string, @Request() req: any) {
    return this.templateService.duplicate(id, req.user.id);
  }
}
