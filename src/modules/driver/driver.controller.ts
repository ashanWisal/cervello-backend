import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { DriverService } from './driver.service';
import { CreateDriverDto } from './dtos/create.driver.dto';

@Controller('drivers')
export class DriverController {
  constructor(private readonly driverServie: DriverService) {}

  @Post()
  create(@Body() body: CreateDriverDto) {
    // every driver will register itselft from an open page route like customer
    // There he will select role and select the Job while registration.
    // and will be reject or selected from Managers
    return this.driverServie.createDriver(body);
  }

  @Get()
  findAll() {
    // Return all drivers
    return 'This action returns all drivers';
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
