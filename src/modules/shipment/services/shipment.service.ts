import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Shipment } from '../entities/shipment.entity';
import { Repository } from 'typeorm';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { TableAlias } from '@app/database/enums/table-alias.enum';

@Injectable()
export class ShipmentService {
  private readonly shipmentAlias = TableAlias.SHIPMENT;
  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
  ) {}

  async create(createShipmentDto: CreateShipmentDto): Promise<Shipment> {
    const shipment = this.shipmentRepository.create(createShipmentDto);
    return this.shipmentRepository.save(shipment);
  }

  findAll() {
    return this.shipmentRepository
      .createQueryBuilder(this.shipmentAlias)
      .leftJoinAndSelect(`${this.shipmentAlias}.pickup_region`, 'pickup_region')
      .leftJoinAndSelect(
        `${this.shipmentAlias}.drop_off_region`,
        'drop_off_region',
      )
      .getMany();
  }

  async findOne(id: number) {
    const shipment = await this.shipmentRepository
      .createQueryBuilder(this.shipmentAlias)
      .leftJoinAndSelect(`${this.shipmentAlias}.pickup_region`, 'pickup_region')
      .leftJoinAndSelect(
        `${this.shipmentAlias}.drop_off_region`,
        'drop_off_region',
      )
      .where(`${this.shipmentAlias}.id = :id`, { id })
      .getOne();

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    return shipment;
  }
}
