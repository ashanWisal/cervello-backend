import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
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

  @Get()
  findAll() {
    return this.employeeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.employeeService.findOne(+id);
  }
}
