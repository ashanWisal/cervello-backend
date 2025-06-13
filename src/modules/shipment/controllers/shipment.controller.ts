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
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { Shipment } from '../entities/shipment.entity';
import { ShipmentService } from '../services/shipment.service';
import { CustomerOnly } from '@app/shared/helpers/roles.access';
import { GetUser } from '@app/shared/decorators/get.user.decorator';
import { User } from '@app/modules/user/entities/user.entity';
import { UpdateShipmentDto } from '../dtos/update-shipment.dto';
import { FindAllShipmentsQueryDto } from '../dtos/find-all-shipments-dto';

@Controller('shipments')
export class ShipmentController {
  constructor(private readonly shipmentService: ShipmentService) {}

  @Post()
  @CustomerOnly()
  async create(@Body() dto: CreateShipmentDto): Promise<Shipment> {
    console.log('Create Shipment DTO:', dto);
    return await this.shipmentService.create(dto);
  }

  @Get()
  async findAll(
    @GetUser() { region_id, role }: User,
    @Query() query: FindAllShipmentsQueryDto,
  ) {
    return await this.shipmentService.findAll({
      region_id,
      role,
      is_negotiating: query?.is_negotiating,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.shipmentService.findOne(+id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateShipmentDto: UpdateShipmentDto,
  ): Promise<Shipment> {
    return this.shipmentService.update(+id, updateShipmentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.shipmentService.remove(+id);
  }
}
