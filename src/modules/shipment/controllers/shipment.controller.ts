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
} from '@nestjs/common';
import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { FindAllShipmentsDto } from '../dtos/find-all-shipments-dto';
import { UpdateShipmentDto } from '../dtos/update-shipment.dto';
import { Shipment } from '../entities/shipment.entity';
import { ShipmentService } from '../services/shipment.service';
import { CustomerOnly } from '@shared/decorators/user-access.decorators';

@Controller('shipments')
export class ShipmentController {
  constructor(private readonly shipmentService: ShipmentService) {}

  @Post()
  @CustomerOnly()
  async create(@Body() dto: CreateShipmentDto): Promise<Shipment> {
    return await this.shipmentService.create(dto);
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

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Shipment> {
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
  async remove(@Param('id') id: string): Promise<void> {
    await this.shipmentService.remove(+id);
  }
}
