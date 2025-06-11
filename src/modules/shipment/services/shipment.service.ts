import { TableAlias } from '@database/enums/table-alias.enum';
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
import { Role } from '@app/modules/role/entities/role.entity';
import { UpdateShipmentDto } from '../dtos/update-shipment.dto';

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

  async findAll({ region_id, role }: { region_id: number; role: Role }) {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.customer`, 'customer')
      .leftJoinAndSelect(`customer.user`, 'user');

    if (role.name != UserRoleEnum.SUPER_ADMIN) {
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
