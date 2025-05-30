// src/category/category.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { ShipmentCategory } from './entities/shipment_category.entity';

@Injectable()
export class ShipmentCategoryService {
  constructor(
    @InjectRepository(ShipmentCategory)
    private shipmentCategoryRepository: Repository<ShipmentCategory>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const { name } = createCategoryDto;

    const isUnique = await this.checkUniqueCategoryName(name);
    if (!isUnique) {
      throw new BadRequestException(
        `Shipment category with name '${name}' already exists`,
      );
    }

    const shipment_category =
      this.shipmentCategoryRepository.create(createCategoryDto);
    return this.shipmentCategoryRepository.save(shipment_category);
  }

  findAll() {
    return this.shipmentCategoryRepository
      .createQueryBuilder('shipment_categories')
      .leftJoinAndSelect('shipment_categories.shipment_types', 'shipment_types')
      .getMany();
  }

  async findOne(id: number) {
    const shipment_category = await this.shipmentCategoryRepository
      .createQueryBuilder('shipment_categories')
      .leftJoinAndSelect('shipment_categories.shipment_types', 'shipment_types')
      .where('shipment_categories.id = :id', { id })
      .getOne();
    if (!shipment_category)
      throw new NotFoundException('Shipment category not found');
    return shipment_category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id);
    await this.shipmentCategoryRepository.update(id, updateCategoryDto);
    return this.findOne(id);
  }

  async remove(id: number) {
    const shipment_category = await this.findOne(id);
    return this.shipmentCategoryRepository.remove(shipment_category);
  }

  async getCategory(name: string): Promise<ShipmentCategory | null> {
    return await this.shipmentCategoryRepository
      .createQueryBuilder('shipment_categories')
      .where('shipment_categories.name = :name', { name })
      .getOne();
  }

  async checkUniqueCategoryName(name: string): Promise<boolean> {
    const shipment_category = await this.getCategory(name);
    return !shipment_category;
  }
}
