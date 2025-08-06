import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { AdminOnly } from '@app/shared/decorators/user-access.decorators';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Patch,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { User } from '../user/entities/user.entity';
import { CreateQEmployeeDto } from './dtos/create-employee.dto';
import { CreateHrDto } from './dtos/create-hr.dto';
import { UpdateHrDto } from './dtos/updare-hr.dto';
import { GetEmployeesQueryDto } from './dtos/get-employees.dto';
import { HrEntity } from './entities/hr.entity';
import { HrService } from './hr.service';

ApiTags('hrs');
@Controller('hrs')
export class HrController {
  constructor(private readonly hrService: HrService) {}

  @Post('add-employees')
  async addEmployee(@Body() dto: CreateQEmployeeDto, @GetUser() { id }: User) {
    return await this.hrService.addEmployee(dto, id);
  }

  @Get('get-employees')
  async getEmployees(
    @GetUser() user: User,
    @Query() query: GetEmployeesQueryDto,
  ) {
    return await this.hrService.getEmployees(user, query);
  }

  @Put('update-employee/:id')
  async updateEmployee(@Param('id') id: any, @Body() dto: any) {
    const completeUpdate = await this.hrService.updateEmployee(+id, dto);
    return completeUpdate;
  }

  @Post()
  @AdminOnly()
  async create(
    @Body() dto: CreateHrDto,
    @GetUser() { id }: User,
  ): Promise<HrEntity> {
    return await this.hrService.create(dto, id);
  }

  @Get()
  async findAll(@Query() user: User): Promise<HrEntity[]> {
    return await this.hrService.findAll(user);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<HrEntity> {
    return await this.hrService.findOne(+id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateHrDto: UpdateHrDto,
  ): Promise<HrEntity> {
    return this.hrService.update(+id, updateHrDto);
  }

  @Patch('terminate-employee/:id')
  async terminateEmployee(@Param('id') id: string) {
    return this.hrService.deactivateEmployee(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.hrService.remove(+id);
  }
}
