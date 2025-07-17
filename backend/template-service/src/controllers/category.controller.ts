import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  ParseUUIDPipe,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { CategoryService } from '../services/category.service';
import { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto';
import { Public } from '../guards/jwt-auth.guard';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @Get()
  @Public()
  async findAll() {
    return this.categoryService.findAll();
  }

  @Get('roots')
  @Public()
  async findRoots() {
    return this.categoryService.findRoots();
  }

  @Get(':id')
  @Public()
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoryService.findOne(id);
  }

  @Get(':id/templates')
  @Public()
  async findWithTemplates(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoryService.findWithTemplates(id);
  }

  @Get(':id/children')
  @Public()
  async getChildren(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoryService.getChildren(id);
  }

  @Get(':id/ancestors')
  @Public()
  async getAncestors(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoryService.getAncestors(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(id, updateCategoryDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.categoryService.remove(id);
  }

  @Post('reorder')
  @HttpCode(HttpStatus.OK)
  async reorder(@Body('categoryIds') categoryIds: string[]) {
    await this.categoryService.reorder(categoryIds);
    return { message: 'Categories reordered successfully' };
  }
}