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
import { FindEmployeesFilterDto } from './dto/find-employee-filter.dto';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../notification/entities/notification.entity';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly dispatcherService: DispatcherService,
    private readonly quoteManagerService: QuoteManagerService,
    private readonly userService: UserService,
    @Inject(forwardRef(() => HrService))
    private readonly hrService: HrService,
    private readonly notificationService: NotificationService,
  ) {}

  async create(user_id: number, dto: CreateEmployeeDto) {
    if (!dto.user) {
      throw new BadRequestException('User data is required');
    }

    try {
      const existingUser = await this.userService.findByEmail(dto.user.email);
      if (existingUser) {
        throw new BadRequestException(
          `User with email ${dto.user.email} already exists`,
        );
      }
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

  async findAll(user: User, query: FindEmployeesFilterDto) {
    try {
      const isActive =
        query.isActive === 'true' || query.isActive === true ? true : false;

      const userRole = user.role as unknown as UserRoleEnum;
      const isAdminOrHR =
        userRole === UserRoleEnum.SUPER_ADMIN ||
        userRole === UserRoleEnum.ADMIN ||
        userRole === UserRoleEnum.HR;

      const baseConditions = {
        region_id: isAdminOrHR ? undefined : user?.region_id,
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

  async updateEmployee(id: number, dto: UpdateEmployeeDto) {
    try {
      const employee = await this.userService.findOne(id);
      if (!employee) {
        throw new NotFoundException(`Employee with ID ${id} not found`);
      }
      const employeeId = dto.employee_id;

      if (!employeeId) {
        throw new BadRequestException('Employee ID is required');
      }

      if (!dto.role) {
        throw new BadRequestException('Role is required');
      }
      switch (dto.role) {
        case UserRoleEnum.DISPATCHER:
          return await this.dispatcherService.update(employeeId, dto);
        case UserRoleEnum.QUOTE_MANAGER:
          return await this.quoteManagerService.update(employeeId, dto);
        case UserRoleEnum.HR:
          return await this.hrService.update(employeeId, dto);
      }
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }
  }

  async terminateEmployee(id: number, terminated_reason: string) {
    try {
      const targetUser = await this.userService.findOne(id);
      if (!targetUser) {
        throw new NotFoundException(`User not found at ID: ${id}`);
      }

      const res = await this.userService.deactivateUser(id, terminated_reason);

      // Create notification for employee termination
      try {
        await this.notificationService.createRoleBasedNotification(
          ['admin', 'hr'],
          {
            type: NotificationType.EMPLOYEE_TERMINATED,
            message: `${targetUser.full_name} has been terminated`,
            metadata: {
              employeeName: targetUser.full_name,
              employeeId: id,
              terminationReason: terminated_reason,
            },
          },
        );
      } catch (notificationError) {
        // Log but don't fail the termination
        console.warn(
          `Failed to create notification for employee termination: ${notificationError.message}`,
        );
      }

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
