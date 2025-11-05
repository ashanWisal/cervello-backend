import { GetUser } from '@app/shared/decorators/get-user.decorator';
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
import { AdminOnly, HROnly } from '@shared/decorators/user-access.decorators';
import { ShipmentOrderFilterDto } from '../shipment/dtos/shipment-order-filter.dto';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { DispatcherService } from './dispatcher.service';
import { CreateDispatcherDto } from './dtos/create-dispatcher.dto';
import { FindAllDispatcherFilterDto } from './dtos/find-all-dispatcher-filter.dto';
import { UpdateDispatcherDto } from './dtos/update-dispatcher.dto';
import { Dispatcher } from './entities/dispatcher.entity';
import { UpdateShipmentOrderDto } from '../shipment/dtos/update-shipment-order.dto';
import { DriverService } from '../driver/driver.service';
import { TruckService } from '../truck/truck.service';
import { FindAllDriverFilterDto } from '../driver/dtos/find.driver.filter.dto';
import { TruckFilterDto } from '../truck/dtos/trucks.filter.dto';

ApiTags('dispatchers');
@Controller('dispatchers')
export class DispatcherController {
  constructor(
    private readonly dispatcherService: DispatcherService,
    private readonly driverService: DriverService,
    protected readonly truckService: TruckService,
  ) {}

  @Post()
  @AdminOnly()
  @HROnly()
  async create(@Body() dto: CreateDispatcherDto): Promise<Dispatcher> {
    return await this.dispatcherService.create(dto);
  }

  @Get()
  async findAll(
    @GetUser() { region_id, role }: User,
    @Query() query: FindAllDispatcherFilterDto,
  ): Promise<Dispatcher[]> {
    return await this.dispatcherService.findAll({
      ...query,
      region_id,
      role: role as unknown as UserRoleEnum,
    });
  }

  @Get('drivers')
  async getDrivers(
    @GetUser() { region_id, role }: User,
    @Query() query: FindAllDriverFilterDto,
  ) {
    return await this.driverService.findDriversByOrigin({
      ...query,
      region_id,
      role: role as unknown as UserRoleEnum,
    });
  }

  @Get('trucks')
  async getTrucks(@GetUser() user: User, @Query() filterDto: TruckFilterDto) {
    return await this.truckService.findTrucksByDispatcherOrigin(
      filterDto,
      user,
    );
  }

  @Get('shipment-orders')
  async getShipmentOrders(@Query() filterDto: ShipmentOrderFilterDto) {
    return await this.dispatcherService.getShipmentOrders(filterDto);
  }

  @Get('shipment-order-detail/:id')
  async getShipmentDetail(@Param('id') id: number) {
    return await this.dispatcherService.shipmentOrderDetail(id);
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

  @Patch('update/:id/shipment-order')
  async updateShipmentOrder(
    @Param('id') id: number,
    @Body() dto: UpdateShipmentOrderDto,
  ) {
    console.log('DTO In updateOrder: ', dto);

    return await this.dispatcherService.updateOrder(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.dispatcherService.remove(+id);
  }
}
