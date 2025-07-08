import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateShipmentOrderDto } from '../dtos/create-shipment-order.dto';
import { ShipmentOrderFilterDto } from '../dtos/shipment-order-filter.dto';
import { ShipmentOrder } from '../entities/shipment-order.entity';
import { UpdateShipmentOrderDto } from '../dtos/update-shipment-order.dto';

@Injectable()
export class ShipmentOrderService {
  constructor(
    @InjectRepository(ShipmentOrder)
    private readonly shipmentOrderRepository: Repository<ShipmentOrder>,
  ) {}

  private queryBuilder(alias: string): SelectQueryBuilder<ShipmentOrder> {
    return this.shipmentOrderRepository.createQueryBuilder(alias);
  }
  async findAll(filterDto: ShipmentOrderFilterDto) {
    const { shipment_type_id, dispatcher_id, customer_id, negotiating_status } =
      filterDto;

    const query = this.queryBuilder('shipment_order').leftJoinAndSelect(
      'shipment_order.shipment',
      'shipment',
    );

    if (!!dispatcher_id) {
      query.andWhere('shipment_order.dispatcher_id = :dispatcher_id', {
        dispatcher_id,
      });
    }

    if (!!shipment_type_id) {
      query.andWhere('shipment.shipment_type_id = :shipment_type_id', {
        shipment_type_id,
      });
    }

    if (!!negotiating_status) {
      query.andWhere('shipment.negotiating_status = :negotiating_status', {
        negotiating_status,
      });
    }

    if (!!customer_id) {
      query.andWhere('shipment.customer_id = :customer_id', {
        customer_id,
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

  async updateDispatcher(
    id: number,
    dispatcher_id: number,
  ): Promise<ShipmentOrder> {
    const shipmentOrder = await this.findOne(id);
    shipmentOrder.dispatcher_id = dispatcher_id;
    return await this.shipmentOrderRepository.save(shipmentOrder);
  }

  async findOne(id: number): Promise<ShipmentOrder> {
    const query = this.queryBuilder('shipment_order')
      .leftJoinAndSelect('shipment_order.dispatcher', 'dispatcher')
      .leftJoinAndSelect('shipment_order.shipment', 'shipment')
      .where('shipment_order.id = :id', { id });

    const shipmentOrder = await query.getOne();

    if (!shipmentOrder) {
      throw new NotFoundException(`Shipment Order with ID ${id} not found`);
    }

    return shipmentOrder;
  }

  async update(
    id: number,
    dto: UpdateShipmentOrderDto,
  ): Promise<ShipmentOrder> {
    try {
      const shipmentOrder = await this.findOne(id);

      if (!shipmentOrder) {
        throw new NotFoundException('Shipment order not found');
      }

      const updated = Object.assign(shipmentOrder, dto);
      return await this.shipmentOrderRepository.save(updated);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to update Shipment order',
        error.message,
      );
    }
  }
}
