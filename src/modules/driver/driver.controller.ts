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

@Controller('drivers')
export class DriverController {
  constructor(private readonly driverServie: DriverService) {}

  @Post()
  @CervelloPartners()
  @AdminAndManagerWithHr()
  async create(@Body() body: CreateDriverDto) {
    return this.driverServie.createDriver(body);
  }

  // This will give us all the drivers in this origin
  @Get()
  async findAll(@Query() filterDto: FindAllDriverFilterDto) {
    return this.driverServie.findAll(filterDto);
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
