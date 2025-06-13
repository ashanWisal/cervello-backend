import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from '../dtos/create-category.dto';
import { ShipmentCategory } from '../entities/shipment-category.entity';
import { UpdateCategoryDto } from '../dtos/update-category.dto';
import { TableAlias } from '@database/enums/table-alias.enum';

@Injectable()
export class ShipmentCategoryService {
  private readonly categoryAlias = TableAlias.SHIPMENT_CATEGORY;
  private readonly typeAlias = TableAlias.SHIPMENT_TYPE;

  constructor(
    @InjectRepository(ShipmentCategory)
    private shipmentCategoryRepository: Repository<ShipmentCategory>,
  ) {}

  async create(
    createCategoryDto: CreateCategoryDto,
  ): Promise<ShipmentCategory> {
    const { name } = createCategoryDto;

    const isUnique = await this.checkUniqueCategoryName(name);
    if (!isUnique) {
      throw new BadRequestException(
        `Shipment category with name '${name}' already exists`,
      );
    }

    const shipment_category =
      await this.shipmentCategoryRepository.create(createCategoryDto);
    return this.shipmentCategoryRepository.save(shipment_category);
  }

  findAll(): Promise<ShipmentCategory[]> {
    return this.shipmentCategoryRepository
      .createQueryBuilder(this.categoryAlias)
      .leftJoinAndSelect(`${this.categoryAlias}.shipment_types`, this.typeAlias)
      .getMany();
  }

  async findOne(id: number): Promise<ShipmentCategory> {
    const category = await this.shipmentCategoryRepository
      .createQueryBuilder(this.categoryAlias)
      .leftJoinAndSelect(`${this.categoryAlias}.shipment_types`, this.typeAlias)
      .where(`${this.categoryAlias}.id = :id`, { id })
      .getOne();

    if (!category) {
      throw new NotFoundException('Shipment category not found');
    }

    return category;
  }

  async update(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<ShipmentCategory> {
    await this.findOne(id);
    await this.shipmentCategoryRepository.update(id, updateCategoryDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<ShipmentCategory> {
    const shipment_category = await this.findOne(id);
    return this.shipmentCategoryRepository.remove(shipment_category);
  }

  getCategory(name: string) {
    return this.shipmentCategoryRepository
      .createQueryBuilder(this.categoryAlias)
      .where(`${this.categoryAlias}.name = :name`, { name })
      .getOne();
  }

  async checkUniqueCategoryName(name: string): Promise<boolean> {
    const shipment_category = await this.getCategory(name);
    return !shipment_category;
  }
}
