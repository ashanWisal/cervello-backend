import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTypeDto } from '../dtos/create-type.dto';
import { ShipmentType } from '../entities/shipment-type.entity';
import { UpdateTypeDto } from '../dtos/update-type.dto';
import { TableAlias } from '@database/enums/table-alias.enum';

@Injectable()
export class ShipmentTypeService {
  private readonly typeAlias = TableAlias.SHIPMENT_TYPE;
  private readonly categoryAlias = TableAlias.SHIPMENT_CATEGORY;

  constructor(
    @InjectRepository(ShipmentType)
    private shipmentTypeRepository: Repository<ShipmentType>,
  ) {}

  async create(createTypeDto: CreateTypeDto): Promise<ShipmentType> {
    const { name } = createTypeDto;

    const isUnique = await this.checkUniqueTypeName(name);
    if (!isUnique) {
      throw new BadRequestException(
        `Shipment type with name '${name}' already exists`,
      );
    }

    const shipment_type =
      await this.shipmentTypeRepository.create(createTypeDto);
    return this.shipmentTypeRepository.save(shipment_type);
  }

  findAll(): Promise<ShipmentType[]> {
    return this.shipmentTypeRepository
      .createQueryBuilder(this.typeAlias)
      .leftJoinAndSelect(
        `${this.typeAlias}.shipment_category`,
        this.categoryAlias,
      )
      .getMany();
  }

  async findOne(id: number): Promise<ShipmentType> {
    const shipmentType = await this.shipmentTypeRepository
      .createQueryBuilder(this.typeAlias)
      .leftJoinAndSelect(
        `${this.typeAlias}.shipment_category`,
        this.categoryAlias,
      )
      .where(`${this.typeAlias}.id = :id`, { id })
      .getOne();

    if (!shipmentType) {
      throw new NotFoundException('Shipment type not found');
    }

    return shipmentType;
  }

  async update(
    id: number,
    updateTypeDto: UpdateTypeDto,
  ): Promise<ShipmentType> {
    await this.findOne(id);
    await this.shipmentTypeRepository.update(id, updateTypeDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<ShipmentType> {
    const shipment_type = await this.findOne(id);
    return this.shipmentTypeRepository.remove(shipment_type);
  }

  getType(name: string) {
    return this.shipmentTypeRepository
      .createQueryBuilder(this.typeAlias)
      .where(`${this.typeAlias}.name = :name`, { name })
      .getOne();
  }

  async checkUniqueTypeName(name: string): Promise<boolean> {
    const shipment_type = await this.getType(name);
    return !shipment_type;
  }
}
