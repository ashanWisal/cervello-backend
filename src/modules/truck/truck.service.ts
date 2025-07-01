import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { CreateTruckDto } from './dtos/create-truck.dto';
import { UpdateTruckDto } from './dtos/update-truck.dto';
import { Truck } from './entities/truck.entity';

@Injectable()
export class TruckService {
  constructor(
    @InjectRepository(Truck)
    private readonly truckRepository: Repository<Truck>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Truck> {
    return this.truckRepository.createQueryBuilder(TableAlias.TRUCK);
  }

  async create(dto: CreateTruckDto, user: User): Promise<Truck> {
    try {
      dto.created_by = user.id;
      dto.created_by_role = user.role as unknown as UserRoleEnum;

      const truck = this.truckRepository.create(dto);
      return await this.truckRepository.save(truck);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create truck. Please try again',
        error.message,
      );
    }
  }

  async findAll(): Promise<Truck[]> {
    return this.queryBuilder()
      .leftJoinAndSelect(
        `${TableAlias.TRUCK}.created_by_user`,
        'created_by_user',
      )
      .getMany();
  }

  async findOne(id: number): Promise<Truck> {
    const truck = await this.queryBuilder()
      .where(`${TableAlias.TRUCK}.id = :id`, { id })
      .leftJoinAndSelect(
        `${TableAlias.TRUCK}.created_by_user`,
        'created_by_user',
      )
      .getOne();
    if (!truck) {
      throw new NotFoundException(`Truck with ID ${id} not found`);
    }
    return truck;
  }

  async update(id: number, dto: UpdateTruckDto, user: User): Promise<Truck> {
    try {
      const truck = await this.findOne(id);

      if (!truck) {
        throw new NotFoundException(`Truck with ID ${id} not found`);
      }

      truck.updated_by = user.id;
      truck.updated_by_role = user.role as unknown as UserRoleEnum;

      const updated = Object.assign(truck, dto);
      return await this.truckRepository.save(updated);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update truck',
        error.message,
      );
    }
  }

  async remove(id: number): Promise<void> {
    const result = await this.truckRepository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Truck with ID ${id} not found`);
    }
  }
}
