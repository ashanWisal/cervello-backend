import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { User } from '../user/entities/user.entity';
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

  async create(user: User, dto: CreateTruckDto): Promise<Truck> {
    try {
      dto.created_by = user.id;

      const truck = this.truckRepository.create(dto);
      return await this.truckRepository.save(truck);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create truck. Please try again',
        error.message,
      );
    }
  }

  async findTrucksByDispatcherOrigin(user: User): Promise<Truck[]> {
    if (!user || !user.region_id) {
      throw new BadRequestException(
        'Logged in user does not have a region assigned',
      );
    }

    return this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.TRUCK}.created_by_user`, `user`)
      .where(`user.region_id = :regionId`, { regionId: user.region_id })
      .getMany();
  }

  async findAll(user: User): Promise<Truck[]> {
    return this.queryBuilder()
      .leftJoinAndSelect(
        `${TableAlias.TRUCK}.created_by_user`,
        'created_by_user',
      )
      .where('created_by_user.region_id = :regionId', {
        regionId: user.region_id,
      })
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

  async update(user: User, id: number, dto: UpdateTruckDto): Promise<Truck> {
    const truck = await this.findOne(id);
    try {
      truck.updated_by = user.id;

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
