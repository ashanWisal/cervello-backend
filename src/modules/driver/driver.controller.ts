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
  create(@Body() body: CreateDriverDto) {
    return this.driverServie.createDriver(body);
  }

  // This will give us all the drivers in this origin
  @Get()
  findAll(@Query() filterDto: FindAllDriverFilterDto) {
    return this.driverServie.findAll(filterDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    // Return a single driver by id
    return `This action returns driver #${id}`;
  }

  @Put(':id')
  update(@Param('id') id: string) {
    // Update a driver by id
    return `This action updates driver #${id}`;
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    // Remove a driver by id
    return `This action removes driver #${id}`;
  }
}
