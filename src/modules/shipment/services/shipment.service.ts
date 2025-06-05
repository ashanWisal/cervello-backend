import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Shipment } from '../entities/shipment.entity';
import { Repository } from 'typeorm';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';

@Injectable()
export class ShipmentService {
  private readonly shipmentAlias = TableAlias.SHIPMENT;
  private readonly userAlias = TableAlias.USER;
  private readonly regionAlias = TableAlias.REGION;
  private readonly customerAlias = TableAlias.CUSTOMER;

  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
  ) {}

  async create(createShipmentDto: CreateShipmentDto): Promise<Shipment> {
    const shipment = this.shipmentRepository.create(createShipmentDto);
    return this.shipmentRepository.save(shipment);
  }

  findAll({ region_id, role }: { region_id: number; role: UserRoleEnum }) {
    console.log('Role:', region_id, role);
    if (role != UserRoleEnum.SUPER_ADMIN) {
      console.log('Region ID:', region_id);
      return this.shipmentRepository
        .createQueryBuilder(this.shipmentAlias)
        .leftJoinAndSelect(`${this.shipmentAlias}.customer`, 'customer')
        .leftJoinAndSelect(`customer.user`, 'user')
        .where(`user.region_id = :region_id`, { region_id })
        .getMany();
    }

    return this.shipmentRepository
      .createQueryBuilder(this.shipmentAlias)
      .leftJoinAndSelect(`${this.shipmentAlias}.customer`, 'customer')
      .leftJoinAndSelect(`customer.user`, 'user')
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
