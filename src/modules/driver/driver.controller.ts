import {
  AdminAndManagerWithHr,
  CervelloPartners,
} from '@app/shared/decorators/user-access.decorators';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { DriverService } from './driver.service';
import { CreateDriverDto } from './dtos/create.driver.dto';
import { FindAllDriverFilterDto } from './dtos/find.driver.filter.dto';
import { OrderAssignedFilters } from './dtos/order-assigned.dto';

@Controller('drivers')
export class DriverController {
  constructor(private readonly driverServie: DriverService) {}

  @Post('create-driver')
  @CervelloPartners()
  @AdminAndManagerWithHr()
  async create(@Body() body: CreateDriverDto) {
    return this.driverServie.createDriver(body);
  }

  @Post('create-truck')
  @CervelloPartners()
  @AdminAndManagerWithHr()
  async createTruck(@Body() body: CreateDriverDto) {
    return this.driverServie.createDriver(body);
  }

  @Get()
  async findAll(@Query() filterDto: FindAllDriverFilterDto) {
    return this.driverServie.findAll(filterDto);
  }

  @Get('shipments')
  async findAllShipments(@Query() filterDto: OrderAssignedFilters) {
    return this.driverServie.findAllShipments(filterDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return `This action returns driver #${id}`;
  }

  @Put(':id')
  async update(@Param('id') id: string) {
    return `This action updates driver #${id}`;
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return `This action removes driver #${id}`;
  }
}
