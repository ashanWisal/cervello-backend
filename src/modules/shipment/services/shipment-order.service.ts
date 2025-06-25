import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateShipmentOrderDto } from '../dtos/create-shipment-order.dto';
import { ShipmentOrder } from '../entities/shipment-order.entity';

@Injectable()
export class ShipmentOrderService {
  constructor(
    @InjectRepository(ShipmentOrder)
    private readonly shipmentOrderRepository: Repository<ShipmentOrder>,
  ) {}

  async createShipmentOrder(
    dto: CreateShipmentOrderDto,
  ): Promise<ShipmentOrder> {
    const shipmentOrder = this.shipmentOrderRepository.create(dto);
    return await this.shipmentOrderRepository.save(shipmentOrder);
  }
}
