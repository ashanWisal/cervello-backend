import { TableAlias } from '@database/enums/table-alias.enum';
import { UserRoleEnum } from '@modules/user/enums/user-roles.enum';
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { Shipment } from '../entities/shipment.entity';
import { UpdateShipmentDto } from '../dtos/update-shipment.dto';
import { PackageService } from './package.service';
import { FindAllShipmentsDto } from '../dtos/find-all-shipments-dto';

@Injectable()
export class ShipmentService {
  private readonly logger = new Logger(ShipmentService.name);

  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
    private readonly packageService: PackageService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Shipment> {
    return this.shipmentRepository.createQueryBuilder(TableAlias.SHIPMENT);
  }

  async create(dto: CreateShipmentDto): Promise<Shipment> {
    const { packages, ...shipmentData } = dto;

    try {
      const shipment = this.shipmentRepository.create(shipmentData);
      const savedShipment = await this.shipmentRepository.save(shipment);

      if (Array.isArray(packages) && packages.length > 0) {
        await this.packageService.createPackage(packages, savedShipment.id);
      }

      return savedShipment;
    } catch (error) {
      this.logger.error('Failed to create shipment', error.stack);
      throw new BadRequestException('Error creating shipment and packages');
    }
  }

  async findAll({ region_id, role, is_negotiating }: FindAllShipmentsDto) {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.customer`, 'customer')
      .leftJoinAndSelect(`customer.user`, 'user')
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.packages`, 'packages');

    if (role.name != UserRoleEnum.SUPER_ADMIN) {
      query.where(`user.region_id = :region_id`, { region_id });
    }

    if (is_negotiating) {
      query.andWhere(
        `${TableAlias.SHIPMENT}.is_negotiating = :is_negotiating`,
        {
          is_negotiating,
        },
      );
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
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.packages`, 'packages')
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
    const shipment = await this.queryBuilder()
      .where(`${TableAlias.SHIPMENT}.id = :id`, { id })
      .getOne();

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
