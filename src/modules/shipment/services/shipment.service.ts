import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Shipment } from '../entities/shipment.entity';
import { Repository } from 'typeorm';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { UpdateShipmentDto } from '../dtos/update-shipment.dto';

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

  async update(
    id: number,
    updateShipmentDto: UpdateShipmentDto,
  ): Promise<Shipment> {
    const shipment = await this.shipmentRepository.findOne({ where: { id } });
    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }

    const updated = Object.assign(shipment, updateShipmentDto);
    return this.shipmentRepository.save(updated);
  }

  async remove(id: number) {
    const shipment = await this.findOne(id);
    return this.shipmentRepository.remove(shipment);
  }
}
