import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Inject,
  forwardRef,
  NotFoundException,
} from '@nestjs/common';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { CreateHrDto } from '../hr/dtos/create-hr.dto';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { DispatcherService } from '../dispatcher/dispatcher.service';
import { QuoteManagerService } from '../quote-manager/quote-manager.service';
import { HrService } from '../hr/hr.service';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import { Repository } from 'typeorm';
import { HrEntity } from '../hr/entities/hr.entity';
import { Dispatcher } from '../dispatcher/entities/dispatcher.entity';
import { QuoteManager } from '../quote-manager/entities/quote-manager.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly dispatcherService: DispatcherService,
    private readonly quoteManagerService: QuoteManagerService,
    private readonly userService: UserService,
    @InjectRepository(HrEntity)
    private readonly hrRepository: Repository<HrEntity>,
    @InjectRepository(Dispatcher)
    private readonly dispatcherRepository: Repository<Dispatcher>,
    @InjectRepository(QuoteManager)
    private readonly quoteManagerRepository: Repository<QuoteManager>,
    @Inject(forwardRef(() => HrService))
    private readonly hrService: HrService,
  ) {}

  async create(user_id: number, dto: CreateEmployeeDto) {
    if (!dto.user) {
      throw new BadRequestException('User data is required');
    }

    try {
      let createdEmployee;
      dto.created_by = user_id;
      switch (dto.role) {
        case UserRoleEnum.DISPATCHER:
          createdEmployee = await this.dispatcherService.create(dto);
          break;

        case UserRoleEnum.QUOTE_MANAGER:
          createdEmployee = await this.quoteManagerService.create(dto);
          break;

        case UserRoleEnum.HR:
          createdEmployee = await this.hrService.create(
            dto as CreateHrDto,
            user_id,
          );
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

  async findAll(user: User, query: any) {
    try {
      const transformedQuery = {
        isActive:
          query.isActive !== undefined
            ? query.isActive === 'true' || query.isActive === true
            : undefined,
      };

      const isActive = transformedQuery.isActive;

      const userRole = user.role.name as UserRoleEnum;

      // Build base conditions
      const baseConditions = {
        region_id: user?.region_id,
        role: userRole,
      };

      // Get employees with proper filtering at database level
      const dispatchers = await this.getFilteredDispatchers(
        baseConditions,
        isActive,
      );
      const quoteManagers = await this.getFilteredQuoteManagers(
        baseConditions,
        isActive,
      );
      const hrEmployees = await this.getFilteredHrEmployees(user, isActive);

      return {
        dispatchers,
        quoteManagers,
        hrEmployees,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch employees',
        error.message,
      );
    }
  }

  private async getFilteredDispatchers(
    baseConditions: { region_id: number; role: UserRoleEnum },
    isActive: boolean | undefined,
  ) {
    const query = this.dispatcherRepository
      .createQueryBuilder('dispatchers')
      .leftJoinAndSelect('dispatchers.user', 'user')
      .where('dispatchers.deleted_at IS NULL');

    // Apply region and role filtering
    if (baseConditions.region_id) {
      query.andWhere('user.region_id = :regionId', {
        regionId: baseConditions.region_id,
      });
    }

    // Apply is_active filtering
    if (isActive !== undefined) {
      query.andWhere('user.is_active = :isActive', { isActive });
    }

    const result = await query.getMany();
    return result;
  }

  private async getFilteredQuoteManagers(
    baseConditions: { region_id: number; role: UserRoleEnum },
    isActive: boolean | undefined,
  ) {
    const query = this.quoteManagerRepository
      .createQueryBuilder('quote_managers')
      .leftJoinAndSelect('quote_managers.user', 'user')
      .where('quote_managers.deleted_at IS NULL');

    // Apply region and role filtering
    if (baseConditions.region_id) {
      query.andWhere('user.region_id = :regionId', {
        regionId: baseConditions.region_id,
      });
    }

    // Apply is_active filtering
    if (isActive !== undefined) {
      query.andWhere('user.is_active = :isActive', { isActive });
    }

    return await query.getMany();
  }

  private async getFilteredHrEmployees(
    user: User,
    isActive: boolean | undefined,
  ) {
    const query = this.hrRepository
      .createQueryBuilder('hrs')
      .leftJoinAndSelect('hrs.user', 'user')
      .where('hrs.deleted_at IS NULL');

    // Apply region filtering for HR employees
    if (user?.region_id) {
      query.andWhere('user.region_id = :regionId', {
        regionId: user.region_id,
      });
    }

    // Apply is_active filtering
    if (isActive !== undefined) {
      query.andWhere('user.is_active = :isActive', { isActive });
    }

    return await query.getMany();
  }

  async updateEmployee(id: number, dto: CreateEmployeeDto) {
    const services = [
      { service: this.dispatcherService, type: UserRoleEnum.DISPATCHER },
      { service: this.quoteManagerService, type: UserRoleEnum.QUOTE_MANAGER },
      { service: this.hrService, type: UserRoleEnum.HR },
    ];

    for (const { service } of services) {
      try {
        const employee = await service.findOne(id);
        if (employee) {
          return await service.update(id, dto);
        }
      } catch (error) {
        console.error(
          `Error finding employee with ID ${id} in ${service.constructor.name}:`,
          error,
        );
        continue;
      }
    }

    throw new NotFoundException(
      `Employee with ID ${id} not found in any role table`,
    );
  }

  async terminateEmployee(id: number) {
    try {
      const targetUser = await this.userService.findOne(id);
      if (!targetUser) {
        throw new NotFoundException(`User not found at ID: ${id}`);
      }

      const res = await this.userService.deactivateUser(id);
      return { message: 'Employee terminated successfully', data: res };
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to terminate employee: ${error.message}`,
      );
    }
  }

  findOne(id: number) {
    return `This action returns a #${id} employee`;
  }
}
