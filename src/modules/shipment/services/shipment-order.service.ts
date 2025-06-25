import { TableAlias } from '@app/database/enums/table-alias.enum';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateShipmentOrderDto } from '../dtos/create-shipment-order.dto';
import { ShipmentOrderFilterDto } from '../dtos/shipment-order-filter.dto';
import { ShipmentOrder } from '../entities/shipment-order.entity';

@Injectable()
export class ShipmentOrderService {
  constructor(
    @InjectRepository(ShipmentOrder)
    private readonly shipmentOrderRepository: Repository<ShipmentOrder>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<ShipmentOrder> {
    return this.shipmentOrderRepository.createQueryBuilder(
      TableAlias.SHIPMENT_ORDER,
    );
  }

  async findAll(filterDto: ShipmentOrderFilterDto) {
    const { shipment_type_id, dispatcher_id } = filterDto;

    const query = this.queryBuilder()
      .leftJoinAndSelect('shipment_orders.shipment', 'shipment')
      .where('shipment_orders.dispatcher_id = :dispatcher_id', {
        dispatcher_id: dispatcher_id,
      });

    if (filterDto.shipment_type_id) {
      query.andWhere('shipment.shipment_type_id = :shipment_type_id', {
        shipment_type_id: shipment_type_id,
      });
    }

    return await query.getMany();
  }

  async createShipmentOrder(
    dto: CreateShipmentOrderDto,
  ): Promise<ShipmentOrder> {
    const shipmentOrder = this.shipmentOrderRepository.create(dto);
    return await this.shipmentOrderRepository.save(shipmentOrder);
  }
}
