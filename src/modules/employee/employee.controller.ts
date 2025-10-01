import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Put,
  Patch,
} from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { User } from '../user/entities/user.entity';
import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { AdminAndManagerWithHr } from '@app/shared/decorators/user-access.decorators';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { FindEmployeesFilterDto } from './dto/find-employee-filter.dto';

@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @AdminAndManagerWithHr()
  async create(
    @Body() createEmployeeDto: CreateEmployeeDto,
    @GetUser() { id }: User,
  ) {
    return this.employeeService.create(id, createEmployeeDto);
  }

  @Put('user/:id')
  @AdminAndManagerWithHr()
  async updateEmployee(
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return await this.employeeService.updateEmployee(+id, dto);
  }

  @Get('user/get-employees')
  async getEmployees(
    @GetUser() user: User,
    @Query() query: FindEmployeesFilterDto,
  ) {
    return await this.employeeService.findAll(user, query);
  }

  @Patch('user/:userId/terminate')
  @AdminAndManagerWithHr()
  async terminateEmployee(
    @Param('userId') userId: string,
    @Body() terminated_reason: { terminate_reason: string },
  ) {
    return await this.employeeService.terminateEmployee(
      +userId,
      terminated_reason.terminate_reason,
    );
  }
}
