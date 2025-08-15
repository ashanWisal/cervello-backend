import { GetUser } from '@app/shared/decorators/get-user.decorator';
import {
  AdminOnly,
  SuperAdminOnly,
} from '@app/shared/decorators/user-access.decorators';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateQEmployeeDto } from '../hr/dtos/create-employee.dto';
import { User } from '../user/entities/user.entity';
import { AdminService } from './admin.service';
import { DashboardQueryDto, OrdersQueryDto } from './dto';
import { CreateAdminDto } from './dtos/create-admin.dto';
import { UpdateAdminDto } from './dtos/update-admin.dto';
import { Admin } from './entities/admin.entity';

@ApiTags('admins')
@Controller('admins')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  async getDashboard(
    @GetUser() user: User,
    @Query() queryDto: DashboardQueryDto,
  ) {
    return await this.adminService.getDashboardStats(user, queryDto);
  }

  @AdminOnly()
  @Get('orders')
  async getOrders(@GetUser() user: User, @Query() queryDto: OrdersQueryDto) {
    return await this.adminService.getOrders(user, queryDto);
  }

  @Get()
  async findAll(): Promise<Admin[]> {
    return await this.adminService.findAll();
  }
  @SuperAdminOnly()
  @Post()
  async create(
    @Body() dto: CreateAdminDto,
    @GetUser() user: User,
  ): Promise<Admin> {
    return await this.adminService.createAdmin(dto, user);
  }

  @Post('add-employees')
  async createEmployee(
    @Body() dto: CreateQEmployeeDto,
    @GetUser() { id }: User,
  ) {
    return await this.adminService.createAdminEmployee(dto, id);
  }

  @Get('get-employees')
  async getEmployees(@GetUser() user: User, @Query() query: any) {
    return await this.adminService.getEmployees(user, query);
  }

  @Patch('terminate-employee/:id')
  async terminateEmployee(@Param('id') id: string) {
    return await this.adminService.terminateEmployee(+id);
  }

  @Patch('reactivate-employee/:id')
  async reactivateEmployee(@Param('id') id: string) {
    return await this.adminService.reactivateEmployee(+id);
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<Admin> {
    return await this.adminService.findOne(id);
  }

  @Put(':id')
  async update(
    @Param('id') id: number,
    @Body() dto: UpdateAdminDto,
  ): Promise<Admin> {
    return await this.adminService.update(id, dto);
  }

  @Put('update-employee/:id')
  async updateEmployee(
    @Param('id') id: string,
    @Body() dto: CreateQEmployeeDto,
  ) {
    const completeUpdate = await this.adminService.updateEmployees(+id, dto);
    return completeUpdate;
  }

  @Delete(':id')
  async delete(@Param('id') id: number): Promise<void> {
    return await this.adminService.remove(id);
  }
}
