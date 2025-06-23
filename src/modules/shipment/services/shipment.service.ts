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
import { FindAllShipmentsDto } from '../dtos/find-all-shipments-dto';
import { UpdateShipmentDto } from '../dtos/update-shipment.dto';
import { Shipment } from '../entities/shipment.entity';
import { PackageService } from './package.service';
import { NegotiationEnum } from '../enums/negotiation-status.enum';
import { NegotiationStateEnum } from '../enums/negotiation-state.enum';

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
      const entity = this.shipmentRepository.create(shipmentData);
      const shipment = await this.shipmentRepository.save(entity);

      if (Array.isArray(packages) && packages?.length > 0) {
        shipment.packages = await this.packageService.createBulk(
          shipment.id,
          packages,
        );
      }

      return shipment;
    } catch (error) {
      this.logger.error('Failed to create shipment', error.stack);
      throw new BadRequestException('Error creating shipment and packages');
    }
  }

  async findAll(dto: FindAllShipmentsDto): Promise<Shipment[]> {
    const {
      region_id,
      role,
      negotiating_status,
      shipment_type_id,
      negotiation_state,
    } = dto;

    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.customer`, 'customer')
      .leftJoinAndSelect(`customer.user`, 'user')
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.packages`, 'packages')
      .where(`${TableAlias.SHIPMENT}.deleted_at IS NULL`);

    if (role != UserRoleEnum.SUPER_ADMIN && !!region_id) {
      query.andWhere(`user.region_id = :region_id`, { region_id });
    }

    if (!!negotiating_status) {
      query.andWhere(
        `${TableAlias.SHIPMENT}.negotiating_status = :negotiating_status`,
        {
          negotiating_status,
        },
      );
    }

    if (!!shipment_type_id) {
      query.andWhere(
        `${TableAlias.SHIPMENT}.shipment_type_id = :shipment_type_id`,
        {
          shipment_type_id,
        },
      );
    }

    if (!!negotiation_state) {
      query.andWhere(
        `${TableAlias.SHIPMENT}.negotiation_state = :negotiation_state`,
        {
          negotiation_state,
        },
      );
    }

    return await query.getMany();
  }

  async findOne(id: number): Promise<Shipment> {
    const query = this.queryBuilder()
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

  async remove(id: number): Promise<void> {
    const shipment = await this.findOne(id);
    await this.shipmentRepository.remove(shipment);
  }

  async updateQuoteDetails(
    shipmentId: number,
    quote_amount: number,
  ): Promise<Shipment> {
    const shipment = await this.findOne(shipmentId);

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    shipment.quote_amount = quote_amount;
    shipment.negotiating_status = NegotiationEnum.UNDER_REVIEW;

    return await this.shipmentRepository.save(shipment);
  }

  async getDashboardSummary(dto: FindAllShipmentsDto) {
    const { region_id, role, negotiating_status } = dto;

    const baseQuery = this.queryBuilder()
      .leftJoin(`${TableAlias.SHIPMENT}.customer`, 'customer')
      .leftJoin(`customer.user`, 'user')
      .where(`${TableAlias.SHIPMENT}.deleted_at IS NULL`);

    if (role !== UserRoleEnum.SUPER_ADMIN && region_id) {
      baseQuery.andWhere('user.region_id = :region_id', { region_id });
    }

    if (negotiating_status) {
      baseQuery.andWhere(
        `${TableAlias.SHIPMENT}.negotiating_status = :negotiating_status`,
        { negotiating_status },
      );
    }

    const states = {
      total: baseQuery.clone(),
      pending: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :pending`, {
          pending: NegotiationStateEnum.PENDING,
        }),
      accepted: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :accepted`, {
          accepted: NegotiationStateEnum.ACCEPTED,
        }),
      rejected: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :rejected`, {
          rejected: NegotiationStateEnum.REJECTED,
        }),
    };

    const [total, pending, accepted, rejected] = await Promise.all([
      states.total.getCount(),
      states.pending.getCount(),
      states.accepted.getCount(),
      states.rejected.getCount(),
    ]);

    return { total, pending, accepted, rejected };
  }
}
