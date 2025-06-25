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
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly, HROnly } from '@shared/decorators/user-access.decorators';
import { ShipmentOrderFilterDto } from '../shipment/dtos/shipment-order-filter.dto';
import { DispatcherService } from './dispatcher.service';
import { CreateDispatcherDto } from './dtos/create-dispatcher.dto';
import { UpdateDispatcherDto } from './dtos/update-dispatcher.dto';
import { Dispatcher } from './entities/dispatcher.entity';

ApiTags('dispatchers');
@Controller('dispatchers')
export class DispatcherController {
  constructor(private readonly dispatcherService: DispatcherService) {}

  @Post()
  @AdminOnly()
  @HROnly()
  async create(@Body() dto: CreateDispatcherDto): Promise<Dispatcher> {
    return await this.dispatcherService.create(dto);
  }

  @Get()
  async findAll(): Promise<Dispatcher[]> {
    return await this.dispatcherService.findAll();
  }

  @Get('shipment-orders')
  async getShipmentOrders(@Query() filterDto: ShipmentOrderFilterDto) {
    return await this.dispatcherService.getShipmentOrders(filterDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Dispatcher> {
    return await this.dispatcherService.findOne(+id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDispatcherDto: UpdateDispatcherDto,
  ): Promise<Dispatcher> {
    return this.dispatcherService.update(+id, updateDispatcherDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.dispatcherService.remove(+id);
  }
}
