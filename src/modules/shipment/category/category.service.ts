// src/category/category.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const { name } = createCategoryDto;

    const isUnique = await this.checkUniqueCategoryName(name);
    if (!isUnique) {
      throw new BadRequestException(
        `Category with name '${name}' already exists`,
      );
    }

    const category = this.categoryRepository.create(createCategoryDto);
    return this.categoryRepository.save(category);
  }

  findAll() {
    return this.categoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.types', 'type')
      .getMany();
  }

  async findOne(id: number) {
    const category = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.types', 'type')
      .where('category.id = :id', { id })
      .getOne();
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id);
    await this.categoryRepository.update(id, updateCategoryDto);
    return this.findOne(id);
  }

  async remove(id: number) {
    const category = await this.findOne(id);
    return this.categoryRepository.remove(category);
  }

  async getCategory(name: string): Promise<Category | null> {
    return await this.categoryRepository
      .createQueryBuilder('category')
      .where('category.name = :name', { name })
      .getOne();
  }

  async checkUniqueCategoryName(name: string): Promise<boolean> {
    const category = await this.getCategory(name);
    return !category;
  }
}
