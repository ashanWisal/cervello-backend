import { GetUser } from '@app/shared/decorators/get-user.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { User } from '../user/entities/user.entity';
import { CreateTruckDto } from './dtos/create-truck.dto';
import { UpdateTruckDto } from './dtos/update-truck.dto';
import { Truck } from './entities/truck.entity';
import { TruckService } from './truck.service';

@ApiTags('trucks')
@Controller('trucks')
export class TruckController {
  constructor(private readonly truckService: TruckService) {}

  @Post()
  create(@Body() dto: CreateTruckDto, @GetUser() user: User): Promise<Truck> {
    return this.truckService.create(dto, user);
  }

  @Get()
  findAll(): Promise<Truck[]> {
    return this.truckService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<Truck> {
    return this.truckService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: number,
    @Body() dto: UpdateTruckDto,
    @GetUser() user: User,
  ): Promise<Truck> {
    return this.truckService.update(id, dto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.truckService.remove(id);
  }
}
