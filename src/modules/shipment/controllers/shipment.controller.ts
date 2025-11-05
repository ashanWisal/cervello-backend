import { User } from '@modules/user/entities/user.entity';
import { UserRoleEnum } from '@modules/user/enums/user-roles.enum';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { FindAllShipmentsDto } from '../dtos/find-all-shipments-dto';
import { UpdateShipmentDto } from '../dtos/update-shipment.dto';
import { Shipment } from '../entities/shipment.entity';
import { ShipmentService } from '../services/shipment.service';
import {
  CustomerAndDriver,
  CustomerOnly,
  DriverOnly,
  Public,
} from '@shared/decorators/user-access.decorators';
import { ShipmentOrder } from '../entities/shipment-order.entity';
import { ShipmentOrderFilterDto } from '../dtos/shipment-order-filter.dto';
import { ShipmentOrderService } from '../services/shipment-order.service';

@ApiTags('shipments')
@Controller('shipments')
export class ShipmentController {
  constructor(
    private readonly shipmentService: ShipmentService,
    private readonly shipmentOrderService: ShipmentOrderService,
  ) {}

  @Post()
  @CustomerOnly()
  @UseInterceptors(FilesInterceptor('files'))
  async create(
    @GetUser() user: User,
    @Body() dto: CreateShipmentDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<Shipment> {
    return await this.shipmentService.create(user, dto, files);
  }

  @Get()
  async findAll(
    @GetUser() { region_id, role, id }: User,
    @Query() query: FindAllShipmentsDto,
  ): Promise<Shipment[]> {
    return await this.shipmentService.findAll({
      ...query,
      region_id,
      id,
      role: role as unknown as UserRoleEnum,
    });
  }
  @Get('shipments-orders')
  @DriverOnly()
  async getAll(
    @GetUser() user: User,
    @Query() query: ShipmentOrderFilterDto,
  ): Promise<ShipmentOrder[]> {
    return await this.shipmentService.getAllShipmentsForDriverOnly(user, query);
  }

  @Get('stats')
  @DriverOnly()
  async getStats(@GetUser() user: User): Promise<Shipment> {
    return await this.shipmentService.getStats(user);
  }
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Shipment> {
    return await this.shipmentService.findOne(+id);
  }

  @Public()
  @Get('tracking/:tracking_id')
  async getTrackingInfo(
    @Param('tracking_id') trackingId: string,
  ): Promise<ShipmentOrder> {
    return this.shipmentOrderService.getTrackingInfo(trackingId);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateShipmentDto: UpdateShipmentDto,
  ): Promise<Shipment> {
    return this.shipmentService.update(+id, updateShipmentDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    await this.shipmentService.remove(+id);
  }

  @Put('orders/:id/status')
  @CustomerAndDriver()
  @UseInterceptors(FilesInterceptor('files'))
  async updateDeliveryStatus(
    @Param('id') id: string,
    @Query('status') status: string,
    @UploadedFiles() files: Express.Multer.File[],
    @GetUser() user: User,
  ): Promise<ShipmentOrder> {
    return await this.shipmentOrderService.updateDeliveryStatus(
      +id,
      status,
      files,
      user,
    );
  }
}
