import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { CreateHrDto } from '../hr/dtos/create-hr.dto';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { DispatcherService } from '../dispatcher/dispatcher.service';
import { QuoteManagerService } from '../quote-manager/quote-manager.service';
import { HrService } from '../hr/hr.service';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly dispatcherService: DispatcherService,
    private readonly quoteManagerService: QuoteManagerService,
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

  findAll() {
    return `This action returns all employee`;
  }

  findOne(id: number) {
    return `This action returns a #${id} employee`;
  }
}
