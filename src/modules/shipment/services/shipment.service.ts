import { TableAlias } from '@app/database/enums/table-alias.enum';
import { UserRoleEnum } from '@modules/user/enums/user-roles.enum';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { Shipment } from '../entities/shipment.entity';

@Injectable()
export class ShipmentService {
  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Shipment> {
    return this.shipmentRepository.createQueryBuilder(TableAlias.SHIPMENT);
  }

  async create(dto: CreateShipmentDto): Promise<Shipment> {
    try {
      const shipment = this.shipmentRepository.create(dto);
      return this.shipmentRepository.save(shipment);
    } catch (error) {
      console.log('Error creating shipment:', error);
      throw new BadRequestException('Error creating shipment');
    }
  }

  async findAll({
    region_id,
    role,
  }: {
    region_id: number;
    role: UserRoleEnum;
  }) {
    console.log('Role:', region_id, role);
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.customer`, 'customer')
      .leftJoinAndSelect(`customer.user`, 'user');

    if (role != UserRoleEnum.SUPER_ADMIN) {
      console.log('Region ID:', region_id);
      query.where(`user.region_id = :region_id`, { region_id });
    }

    return await query.getMany();
  }

  async findOne(id: number): Promise<Shipment> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(
        `${TableAlias.SHIPMENT}.pickup_region`,
        'pickup_region',
      )
      .leftJoinAndSelect(
        `${TableAlias.SHIPMENT}.drop_off_region`,
        'drop_off_region',
      )
      .where(`${TableAlias.SHIPMENT}.id = :id`, { id });

    const shipment = await query.getOne();

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    return shipment;
  }
}
