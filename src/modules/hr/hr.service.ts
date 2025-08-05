import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { DispatcherService } from '../dispatcher/dispatcher.service';
import { QuoteManagerService } from '../quote-manager/quote-manager.service';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { UserService } from '../user/user.service';
import { CreateQEmployeeDto } from './dtos/create-employee.dto';
import { CreateHrDto } from './dtos/create-hr.dto';
import { UpdateHrDto } from './dtos/updare-hr.dto';
import { HrEntity } from './entities/hr.entity';
import { FindAllDispatcherFilterDto } from '../dispatcher/dtos/find-all-dispatcher-filter.dto';
import { RegionFilterShipmentDto } from '../quote-manager/dtos/region-shipments-filter.dto';

@Injectable()
export class HrService {
  constructor(
    @InjectRepository(HrEntity)
    private readonly hrRepository: Repository<HrEntity>,
    private readonly dispatcherService: DispatcherService,
    private readonly quoteManagerService: QuoteManagerService,
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<HrEntity> {
    return this.hrRepository.createQueryBuilder(TableAlias.HR);
  }
  async addEmployee(dto: CreateQEmployeeDto, user_id: number) {
    if (!dto.user) {
      throw new BadRequestException('User data is required');
    }

    try {
      let createdEmployee;

      switch (dto.role) {
        case UserRoleEnum.DISPATCHER:
          dto.created_by = user_id;
          createdEmployee = await this.dispatcherService.create(dto);
          break;

        case UserRoleEnum.QUOTE_MANAGER:
          dto.created_by = user_id;
          createdEmployee = await this.quoteManagerService.create(dto);
          break;

        case UserRoleEnum.HR:
          dto.created_by = user_id;
          createdEmployee = await this.create(dto as CreateHrDto, user_id);
          break;
        default:
          throw new BadRequestException('Unsupported employee role');
      }

      return {
        message: 'Employee added successfully',
        user: createdEmployee.user,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to add employee',
        error.message,
      );
    }
  }

  async getAllEmployee(user: User) {
    try {
      const filterDispatcher: FindAllDispatcherFilterDto = {
        region_id: user?.region_id,
        role: user?.role?.name as UserRoleEnum,
      };

      const dispatchers =
        await this.dispatcherService.findAll(filterDispatcher);

      const filterQuoteManager: RegionFilterShipmentDto = {
        region_id: user?.region_id,
        role: user?.role?.name as UserRoleEnum,
      };

      const quoteManagers =
        await this.quoteManagerService.findAll(filterQuoteManager);

      const hrEmployees = await this.findAll(user);

      return {
        dispatchers: dispatchers.filter((d) => d.user?.is_active !== false),
        quoteManagers: quoteManagers.filter((q) => q.user?.is_active !== false),
        hrEmployees: hrEmployees.filter((h) => h.user?.is_active !== false),
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch all employees',
        error.message,
      );
    }
  }

  async getInactiveEmployees(user: User) {
    try {
      const filterDispatcher: FindAllDispatcherFilterDto = {
        region_id: user?.region_id,
        role: user?.role?.name as UserRoleEnum,
      };

      const dispatchers =
        await this.dispatcherService.findAll(filterDispatcher);

      const filterQuoteManager: RegionFilterShipmentDto = {
        region_id: user?.region_id,
        role: user?.role?.name as UserRoleEnum,
      };

      const quoteManagers =
        await this.quoteManagerService.findAll(filterQuoteManager);

      const hrEmployees = await this.findAll(user);

      return {
        dispatchers: dispatchers.filter((d) => d.user?.is_active === false),
        quoteManagers: quoteManagers.filter((q) => q.user?.is_active === false),
        hrEmployees: hrEmployees.filter((h) => h.user?.is_active === false),
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch inactive employees',
        error.message,
      );
    }
  }

  async updateEmployee(id: number, dto: CreateQEmployeeDto) {
    const services = [
      { service: this.dispatcherService, type: 'Dispatcher' },
      { service: this.quoteManagerService, type: 'Quote Manager' },
      { service: this, type: 'HR Employee' },
    ];

    for (const { service, type } of services) {
      try {
        // Try to find the employee
        const employee = await service.findOne(id);
        if (employee) {
          // If found, update the employee
          return await service.update(id, dto);
        }
      } catch (error) {
        console.error(`Error updating ${type}:`, error.message);
        continue;
      }
    }

    // If no employee was found in any service
    throw new NotFoundException(
      `Employee with ID ${id} not found in any role table`,
    );
  }

  async create(dto: CreateHrDto, user_id: number): Promise<HrEntity> {
    if (!dto.user) {
      throw new BadRequestException('User data is required to create HR');
    }

    const createdUser = await this.authService.register(dto.user);
    try {
      dto.created_by = user_id;
      const dispatcher = this.hrRepository.create({
        ...dto,
        user: createdUser,
      });

      return await this.hrRepository.save(dispatcher);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create HR',
        error.message,
      );
    }
  }

  async deactivateEmployee(id: number) {
    return await this.userService.deactivateUser(id);
  }

  // async findAll(user: User): Promise<HrEntity[]> {
  //   const query = this.queryBuilder().where(
  //     `${TableAlias.}.deleted_at IS NULL`,
  //   );

  //   if (user.role.name === UserRoleEnum.ADMIN) {
  //     query.andWhere(`${TableAlias.ADMIN}.created_by = :userId`, {
  //       userId: user.id,
  //     });
  //   }

  //   return await query.getMany();
  // }

  async findAll(user: User): Promise<HrEntity[]> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.HR}.user`, 'user')
      .where(`${TableAlias.HR}.deleted_at IS NULL`);

    if (
      user.role.name === UserRoleEnum.ADMIN ||
      user.role.name === UserRoleEnum.HR
    ) {
      query.andWhere(`${TableAlias.HR}.created_by = :userId`, {
        userId: user.id,
      });
    }

    return await query.getMany();
  }

  async findOne(id: number): Promise<HrEntity> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.HR}.user`, 'user')
      .where(`${TableAlias.HR}.id = :id`, { id });

    return await query.getOne();
  }
  async update(id: number, dto: UpdateHrDto): Promise<HrEntity> {
    let updatedValue;
    const hr = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.HR}.user`, 'user')
      .where(`${TableAlias.HR}.id = :id`, { id })
      .getOne();

    if (!hr) {
      throw new NotFoundException(`HR with ID ${id} not found`);
    }

    if (dto.user) {
      updatedValue = await this.userService.update(hr.user.id, dto.user);
    }

    try {
      const updatedHr = Object.assign(hr, {
        ...dto,
        user: updatedValue,
      });

      return await this.hrRepository.save(updatedHr);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update HR',
        error.message,
      );
    }
  }

  async remove(id: number): Promise<void> {
    const hr = await this.findOne(+id);
    if (!hr) {
      throw new NotFoundException(`HR with ID ${id} not found`);
    }
    await this.hrRepository.remove(hr);
  }
}
