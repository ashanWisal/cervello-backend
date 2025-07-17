import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateDriverDto } from './dtos/create.driver.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Driver } from './entities/driver.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { FindAllDriverFilterDto } from './dtos/find.driver.filter.dto';
import { OrderAssignedFilters } from './dtos/order-assigned.dto';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    private readonly authService: AuthService,
    private readonly orderService: ShipmentOrderService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Driver> {
    return this.driverRepository.createQueryBuilder(TableAlias.DRIVER);
  }

  async findDriversByOrigin(dto: FindAllDriverFilterDto): Promise<Driver[]> {
    const { region_id, role, driver_type } = dto;
    if (!role || !region_id) {
      throw new BadRequestException(
        'Logged in user does not have a region assigned',
      );
    }

    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, `user`)
      .where(`user.region_id = :regionId`, { regionId: region_id });

    if (!!driver_type) {
      query.andWhere(`${TableAlias.DRIVER}.driver_type = :driver_type`, {
        driver_type,
      });
    }

    return await query.getMany();
  }

  // All assigned shipments to this drivers
  async findAllShipments(filterDto?: Partial<OrderAssignedFilters>) {
    return this.orderService.findOrderForPartners(filterDto);
  }

  // Drivers
  async findAll(
    filterDto?: Partial<FindAllDriverFilterDto>,
  ): Promise<Driver[]> {
    const { region_id, role, driver_type, is_company_employee } = filterDto;

    const query = this.queryBuilder().leftJoinAndSelect(
      `${TableAlias.DRIVER}.user`,
      `user`,
    );

    if (!!driver_type) {
      query.andWhere(`${TableAlias.DRIVER}.driver_type = :driver_type`, {
        driver_type,
      });
    }

    if (!!is_company_employee) {
      query.andWhere(
        `${TableAlias.DRIVER}.is_company_employee = :is_company_employee`,
        {
          is_company_employee,
        },
      );
    }

    if (region_id) {
      query.andWhere(`user.region_id = :region_id`, { region_id });
    }
    if (role) {
      query.andWhere(`user.role = :role`, { role });
    }
    return await query.getMany();
  }

  async findOne(id: number): Promise<Driver | null> {
    return this.driverRepository.findOneBy({ id });
  }

  async createDriver(data: CreateDriverDto): Promise<Driver> {
    if (!data.user) {
      throw new BadRequestException('User data is required to create Driver');
    }

    let createdUser;
    try {
      createdUser = await this.authService.register(data.user);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create User',
        error.message,
      );
    }

    try {
      const driver = this.driverRepository.create({
        ...data,
        user: createdUser,
      });
      return await this.driverRepository.save(driver);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Driver',
        error.message,
      );
    }
  }
}
