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
import { ToggleEmployeeStatusDto } from './dto/toggle-employee-status.dto';
import { User } from '../user/entities/user.entity';
import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { AdminAndManagerWithHr } from '@app/shared/decorators/user-access.decorators';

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

  @Put('/:id')
  @AdminAndManagerWithHr()
  async updateEmployee(
    @Param('id') id: string,
    @Body() dto: CreateEmployeeDto,
  ) {
    console.log('id', id);
    return await this.employeeService.updateEmployee(+id, dto);
  }

  @Get('get-employees')
  async getEmployees(@GetUser() user: User, @Query() query: any) {
    return await this.employeeService.findAll(user, query);
  }

  @Patch('toggle-status/:id')
  @AdminAndManagerWithHr()
  async toggleEmployeeStatus(
    @Param('id') id: string,
    @Body() toggleStatusDto: ToggleEmployeeStatusDto,
    @GetUser() user: User,
  ) {
    return await this.employeeService.employeeActivation(
      +id,
      toggleStatusDto.action,
      user,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.employeeService.findOne(+id);
  }
}
