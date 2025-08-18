import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { CreateQEmployeeDto } from '../hr/dtos/create-employee.dto';
import { User } from '../user/entities/user.entity';
import { GetUser } from '@app/shared/decorators/get-user.decorator';

@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  async create(
    @Body() createEmployeeDto: CreateQEmployeeDto,
    @GetUser() { id }: User,
  ) {
    return this.employeeService.create(createEmployeeDto, id);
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
