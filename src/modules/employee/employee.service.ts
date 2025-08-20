import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Inject,
  forwardRef,
  NotFoundException,
} from '@nestjs/common';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { CreateHrDto } from '../hr/dtos/create-hr.dto';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { DispatcherService } from '../dispatcher/dispatcher.service';
import { QuoteManagerService } from '../quote-manager/quote-manager.service';
import { HrService } from '../hr/hr.service';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly dispatcherService: DispatcherService,
    private readonly quoteManagerService: QuoteManagerService,
    private readonly userService: UserService,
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
      const dispatchers = await this.dispatcherService.getFilteredDispatchers(
        baseConditions,
        isActive,
      );
      const quoteManagers =
        await this.quoteManagerService.getFilteredQuoteManagers(
          baseConditions,
          isActive,
        );
      const hrEmployees = await this.hrService.getFilteredHrEmployees(
        user,
        isActive,
      );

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

  // async updateEmployee(id: number, dto: CreateEmployeeDto) {
  //   const services = [
  //     { service: this.dispatcherService, type: UserRoleEnum.DISPATCHER },
  //     { service: this.quoteManagerService, type: UserRoleEnum.QUOTE_MANAGER },
  //     { service: this.hrService, type: UserRoleEnum.HR },
  //   ];

  //   for (const { service } of services) {
  //     try {
  //       const employee = await service.findOne(id);
  //       if (employee) {
  //         return await service.update(id, dto);
  //       }
  //     } catch (error) {
  //       console.error(
  //         `Error finding employee with ID ${id} in ${service.constructor.name}:`,
  //         error,
  //       );
  //       continue;
  //     }
  //   }

  //   throw new NotFoundException(
  //     `Employee with ID ${id} not found in any role table`,
  //   );
  // }

  async updateEmployee(
    id: number,
    dto: UpdateEmployeeDto,
    targetRole?: UserRoleEnum,
  ) {
    const services = [
      { service: this.dispatcherService, type: UserRoleEnum.DISPATCHER },
      { service: this.quoteManagerService, type: UserRoleEnum.QUOTE_MANAGER },
      { service: this.hrService, type: UserRoleEnum.HR },
    ];

    if (targetRole) {
      const targetService = services.find((s) => s.type === targetRole);
      if (!targetService) {
        throw new NotFoundException(`Service for role ${targetRole} not found`);
      }

      try {
        const employee = await targetService.service.findOne(id);
        if (employee) {
          const mappedDto = this.mapDtoForRole(dto, targetRole);
          return await targetService.service.update(id, mappedDto);
        }
        throw new NotFoundException(
          `Employee with ID ${id} not found in ${targetRole} table`,
        );
      } catch (error) {
        console.error(
          `Error updating ${targetRole} employee with ID ${id}:`,
          error,
        );
        throw new NotFoundException(
          `Employee with ID ${id} not found in ${targetRole} table`,
        );
      }
    }

    // Original logic for backward compatibility (update first found)
    for (const { service, type } of services) {
      try {
        const employee = await service.findOne(id);
        if (employee) {
          const mappedDto = this.mapDtoForRole(dto, type);
          return await service.update(id, mappedDto);
        }
      } catch (error) {
        console.error(
          `Error finding employee with ID ${id} in ${type}:`,
          error,
        );
        continue;
      }
    }

    throw new NotFoundException(
      `Employee with ID ${id} not found in any role table`,
    );
  }

  private mapDtoForRole(dto: UpdateEmployeeDto, role: UserRoleEnum) {
    switch (role) {
      case UserRoleEnum.DISPATCHER:
        return {
          user: dto.user,
          date_of_joining: dto.date_of_joining,
          highest_education: dto.highest_education,
          created_by: dto.created_by,
        };
      case UserRoleEnum.QUOTE_MANAGER:
        return {
          user: dto.user,
          date_of_joining: dto.date_of_joining,
          highest_education: dto.highest_education,
          created_by: dto.created_by,
          is_refused_or_failed_drug_test: dto.is_refused_or_failed_drug_test,
        };
      case UserRoleEnum.HR:
        return {
          user: dto.user,
          user_id: dto.user_id,
          created_by: dto.created_by,
          date_of_joining: dto.date_of_joining,
          highest_education: dto.highest_education,
          is_refused_or_failed_drug_test: dto.is_refused_or_failed_drug_test,
        };
      default:
        throw new BadRequestException('Unsupported employee role');
    }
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
