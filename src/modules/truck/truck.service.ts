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
import { TruckFilterDto } from './dtos/trucks.filter.dto';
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

  async findTrucksByDispatcherOrigin(
    filterDto?: TruckFilterDto,
  ): Promise<Truck[]> {
    const { is_company_vehicle } = filterDto;
    const qb = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.TRUCK}.created_by_user`, 'user')
      .where(`${TableAlias.TRUCK}.deleted_at IS NULL`);

    if (!!is_company_vehicle) {
      qb.andWhere(
        `${TableAlias.TRUCK}.is_company_vehicle = :isCompanyVehicle`,
        {
          isCompanyVehicle: is_company_vehicle,
        },
      );
    }

    return qb.getMany();
  }

  async findAll(user: User, query: TruckFilterDto): Promise<Truck[]> {
    const qb = this.queryBuilder().leftJoinAndSelect(
      `${TableAlias.TRUCK}.created_by_user`,
      'created_by_user',
    );

    // Company drivers: exclude trucks created by lease-on or owner-operator
    if (
      user.role.toString() !== UserRoleEnum.LEASE_ON &&
      user.role.toString() !== UserRoleEnum.OWNER_OPERATOR
    ) {
      qb.andWhere(`created_by_user.role NOT IN (:...roles)`, {
        roles: ['lease-on', 'owner-operator'],
      });
    } else {
      // Lease-on or owner-operator: only show their own trucks
      qb.andWhere(`${TableAlias.TRUCK}.created_by = :userId`, {
        userId: user.id,
      });
    }

    // Always filter by region if present
    if (user.region_id) {
      qb.andWhere('created_by_user.region_id = :regionId', {
        regionId: user.region_id,
      });
    }

    // Dynamic filters from query
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        qb.andWhere(`${TableAlias.TRUCK}.${key} = :${key}`, { [key]: value });
      }
    });

    return qb.getMany();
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
