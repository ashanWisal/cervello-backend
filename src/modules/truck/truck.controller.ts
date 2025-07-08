import { GetUser } from '@app/shared/decorators/get-user.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { User } from '../user/entities/user.entity';
import { CreateTruckDto } from './dtos/create-truck.dto';
import { UpdateTruckDto } from './dtos/update-truck.dto';
import { Truck } from './entities/truck.entity';
import { TruckService } from './truck.service';
import { TruckFilterDto } from './dtos/trucks.filter.dto';

@ApiTags('trucks')
@Controller('trucks')
export class TruckController {
  constructor(private readonly truckService: TruckService) {}

  @Post()
  create(@GetUser() user: User, @Body() dto: CreateTruckDto): Promise<Truck> {
    return this.truckService.create(user, dto);
  }

  @Get()
  findAll(
    @GetUser() user: User,
    @Query() query: TruckFilterDto,
  ): Promise<Truck[]> {
    return this.truckService.findAll(user, query);
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<Truck> {
    return this.truckService.findOne(id);
  }

  @Patch(':id')
  update(
    @GetUser() user: User,
    @Param('id') id: number,
    @Body() dto: UpdateTruckDto,
  ): Promise<Truck> {
    return this.truckService.update(user, id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.truckService.remove(id);
  }
}
