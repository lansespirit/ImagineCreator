import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { TemplateService } from '../services/template.service';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
  TemplateSearchDto,
  SimilarTemplatesDto,
  UpdateTagsDto,
  AddTagsDto,
  RemoveTagsDto,
} from '../dto/template.dto';
import { JwtAuthGuard, Public } from '../guards/jwt-auth.guard';
import { JwtPayload } from '../auth/jwt.strategy';

@Controller('templates')
@UseGuards(JwtAuthGuard)
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  @Post()
  async create(@Body() createTemplateDto: CreateTemplateDto, @Request() req: { user: JwtPayload }) {
    return this.templateService.create(createTemplateDto, req.user);
  }

  @Get()
  @Public()
  async findAll(@Query() searchDto: TemplateSearchDto) {
    return this.templateService.findAll(searchDto);
  }

  @Get('popular')
  @Public()
  async getPopular(@Query('limit') limit?: number) {
    return this.templateService.getPopular(limit);
  }

  @Get('latest')
  @Public()
  async getLatest(@Query('limit') limit?: number) {
    return this.templateService.getLatest(limit);
  }

  @Get('my')
  async getMyTemplates(
    @Request() req: { user: JwtPayload },
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ) {
    return this.templateService.findByCreator(req.user.sub, limit, offset);
  }

  @Post('similar')
  @Public()
  async findSimilar(@Body() similarTemplatesDto: SimilarTemplatesDto) {
    return this.templateService.findSimilar(similarTemplatesDto);
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.templateService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTemplateDto: UpdateTemplateDto,
    @Request() req: { user: JwtPayload }
  ) {
    return this.templateService.update(id, updateTemplateDto, req.user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseUUIDPipe) id: string, @Request() req: { user: JwtPayload }) {
    await this.templateService.remove(id, req.user);
  }

  @Post(':id/use')
  @HttpCode(HttpStatus.OK)
  async incrementUsage(@Param('id', ParseUUIDPipe) id: string) {
    await this.templateService.incrementUsage(id);
    return { message: 'Usage count incremented' };
  }

  @Get('creator/:creatorId')
  @Public()
  async findByCreator(
    @Param('creatorId', ParseUUIDPipe) creatorId: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number
  ) {
    return this.templateService.findByCreator(creatorId, limit, offset);
  }

  // Tag Management for Templates using metadata
  @Patch(':id/tags')
  async updateTemplateTags(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTagsDto: UpdateTagsDto,
    @Request() req: { user: JwtPayload }
  ) {
    return this.templateService.updateTemplateTags(id, updateTagsDto.tagsDimensions, req.user);
  }

  @Post(':id/tags/add')
  async addTagsToTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() addTagsDto: AddTagsDto,
    @Request() req: { user: JwtPayload }
  ) {
    return this.templateService.addTagsToTemplate(
      id,
      addTagsDto.dimension,
      addTagsDto.tags,
      req.user
    );
  }

  @Post(':id/tags/remove')
  async removeTagsFromTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() removeTagsDto: RemoveTagsDto,
    @Request() req: { user: JwtPayload }
  ) {
    return this.templateService.removeTagsFromTemplate(
      id,
      removeTagsDto.dimension,
      removeTagsDto.tags,
      req.user
    );
  }

  @Get(':id/tags')
  @Public()
  async getTemplateTags(@Param('id', ParseUUIDPipe) id: string) {
    return this.templateService.getTemplateTags(id);
  }
}
