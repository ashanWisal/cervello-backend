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
import {
  CustomerOnly,
  Public,
} from '@shared/decorators/user-access.decorators';
import { ShipmentOrderFilterDto } from '../shipment/dtos/shipment-order-filter.dto';
import { CustomerService } from './customer.service';
import { QuoteAcceptReject } from './dto/quote-accept-reject.dto';
import { Customer } from './entities/customer.entity';
import { UpdateCustomerDto } from './dto/update.customer.dto';
import { ShipmentOrder } from '../shipment/entities/shipment-order.entity';

@Controller('customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}
  @Post()
  @Public()
  create(@Body() dto: any) {
    return this.customerService.create(dto);
  }

  @Get()
  async findAll(@Query('region_id') regionId?: number): Promise<Customer[]> {
    return this.customerService.findAll(regionId);
  }

  @Get('shipment-orders')
  async getCustomerShipment(@Query() query: ShipmentOrderFilterDto) {
    return await this.customerService.getCustomerShipment(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<Customer> {
    return this.customerService.findOne(+id);
  }

  @Get('shipment-tracking/:tracking_id')
  async getTrackingInfo(
    @Param('tracking_id') trackingId: string,
  ): Promise<ShipmentOrder> {
    return this.customerService.getTrackingInfo(trackingId);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ): Promise<Customer> {
    console.log('id', id);
    return this.customerService.update(+id, updateCustomerDto);
  }

  @CustomerOnly()
  @Patch('quotes/:id/accept-reject')
  async quoteAcceptOrReject(
    @Param('id') id: number,
    @Body() dto: QuoteAcceptReject,
  ) {
    return this.customerService.acceptOrReject(+id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    return this.customerService.remove(+id);
  }
}
