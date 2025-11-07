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
    user?: User,
  ): Promise<Truck[]> {
    const { is_company_vehicle } = filterDto;
    const qb = this.queryBuilder()
      .leftJoinAndSelect(
        `${TableAlias.TRUCK}.created_by_user`,
        'created_by_user',
      )
      .leftJoin('created_by_user.role', 'role')
      .where(`${TableAlias.TRUCK}.deleted_at IS NULL`)
      .andWhere(`role.name != :ownerOperator`, {
        ownerOperator: UserRoleEnum.OWNER_OPERATOR,
      });

    if (user?.region_id) {
      qb.andWhere('created_by_user.region_id = :regionId', {
        regionId: user.region_id,
      });
    }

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

  async findAll(query?: TruckFilterDto, user?: User): Promise<Truck[]> {
    const {
      is_company_vehicle,
      truck_type,

      transmission,
      availability_status,
      make,
      model,
      year,
      is_drop_trailer,
      has_chains,
      has_doubles,
      is_lift_gate,
      has_traps,
      has_carbon_complaint,
      is_conestoga,
      can_float,
      has_material_equipment,
      has_sand_blower,
      truck_reg_no,
      assigned_driver_id,
    } = query;

    const qb = this.queryBuilder()
      .leftJoinAndSelect(
        `${TableAlias.TRUCK}.created_by_user`,
        'created_by_user',
      )
      .leftJoin('created_by_user.role', 'role');

    if (user) {
      if (
        user.role.toString() !== UserRoleEnum.LEASE_OWN &&
        user.role.toString() !== UserRoleEnum.OWNER_OPERATOR
      ) {
        qb.andWhere(`role.name NOT IN (:...roles)`, {
          roles: [UserRoleEnum.LEASE_OWN, UserRoleEnum.OWNER_OPERATOR],
        });
      } else {
        qb.andWhere(`${TableAlias.TRUCK}.created_by = :userId`, {
          userId: user.id,
        });
      }

      if (user.region_id) {
        qb.andWhere('created_by_user.region_id = :regionId', {
          regionId: user.region_id,
        });
      }
    }

    if (is_company_vehicle !== undefined) {
      qb.andWhere(
        `${TableAlias.TRUCK}.is_company_vehicle = :isCompanyVehicle`,
        {
          isCompanyVehicle: is_company_vehicle,
        },
      );
    }

    if (truck_type) {
      qb.andWhere(`${TableAlias.TRUCK}.truck_type = :truck_type`, {
        truck_type,
      });
    }

    if (transmission) {
      qb.andWhere(`${TableAlias.TRUCK}.transmission = :transmission`, {
        transmission,
      });
    }

    if (availability_status) {
      qb.andWhere(
        `${TableAlias.TRUCK}.availability_status = :availability_status`,
        { availability_status },
      );
    }

    if (make) {
      qb.andWhere(`${TableAlias.TRUCK}.make LIKE :make`, { make: `%${make}%` });
    }

    if (model) {
      qb.andWhere(`${TableAlias.TRUCK}.model LIKE :model`, {
        model: `%${model}%`,
      });
    }

    if (year) {
      qb.andWhere(`${TableAlias.TRUCK}.year = :year`, { year });
    }

    if (truck_reg_no) {
      qb.andWhere(`${TableAlias.TRUCK}.truck_reg_no LIKE :truck_reg_no`, {
        truck_reg_no: `%${truck_reg_no}%`,
      });
    }

    if (assigned_driver_id !== undefined) {
      qb.andWhere(
        `${TableAlias.TRUCK}.assigned_driver_id = :assigned_driver_id`,
        { assigned_driver_id },
      );
    }

    // Boolean flags
    const booleanFilters = {
      is_drop_trailer,
      has_chains,
      has_doubles,
      is_lift_gate,
      has_traps,
      has_carbon_complaint,
      is_conestoga,
      can_float,
      has_material_equipment,
      has_sand_blower,
    };

    for (const [key, value] of Object.entries(booleanFilters)) {
      if (value !== undefined) {
        qb.andWhere(`${TableAlias.TRUCK}.${key} = :${key}`, { [key]: value });
      }
    }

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
