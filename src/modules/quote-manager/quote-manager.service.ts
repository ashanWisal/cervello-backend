import { TableAlias } from '@database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { Shipment } from '../shipment/entities/shipment.entity';
import { ShipmentService } from '../shipment/services/shipment.service';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { UserService } from '../user/user.service';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { RegionFilterShipmentDto } from './dtos/region-shipments-filter.dto';
import { UpdateQuoteManagerDto } from './dtos/update-quote-manager.dto';
import { QuoteManager } from './entities/quote-manager.entity';

@Injectable()
export class QuoteManagerService {
  constructor(
    @InjectRepository(QuoteManager)
    private readonly quoteManagerRepository: Repository<QuoteManager>,
    private readonly userService: UserService,
    private readonly authService: AuthService,
    private readonly shipmentService: ShipmentService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<QuoteManager> {
    return this.quoteManagerRepository.createQueryBuilder(
      TableAlias.QUOTE_MANAGER,
    );
  }

  async create(dto: CreateQuoteManagerDto): Promise<QuoteManager> {
    if (!dto.user) {
      throw new BadRequestException(
        'User data is required to create QuoteManager',
      );
    }

    const createdUser = await this.authService.register(dto.user);
    try {
      const quoteManager = this.quoteManagerRepository.create({
        ...dto,
        user: createdUser,
      });

      return await this.quoteManagerRepository.save(quoteManager);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Quote Manager',
        error.message,
      );
    }
  }

  async createQuotation(
    shipmentId: number,
    quote_amount: number,
  ): Promise<Shipment> {
    return await this.shipmentService.updateQuoteDetails(
      shipmentId,
      quote_amount,
    );
  }

  async findAll(dto: RegionFilterShipmentDto) {
    const { region_id, role } = dto;

    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.QUOTE_MANAGER}.user`, 'user')
      .where(`${TableAlias.QUOTE_MANAGER}.deleted_at IS NULL`);

    if (role !== UserRoleEnum.SUPER_ADMIN && region_id) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('user.region_id = :region_id', { region_id })
            .orWhere(`EXISTS (
              SELECT 1 FROM shipments s
              LEFT JOIN customers c ON s.customer_id = c.id
              LEFT JOIN users u ON c.user_id = u.id
              WHERE s.pickup_country_id = :region_id
                AND u.id = user.id
                AND s.deleted_at IS NULL
            )`);
        }),
      );
    }

    return await query.getMany();
  }

  async findOne(id: number) {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.QUOTE_MANAGER}.user`, 'user')
      .where(`${TableAlias.QUOTE_MANAGER}.id = :id`, { id });

    return await query.getOne();
  }

  async update(id: number, dto: UpdateQuoteManagerDto): Promise<QuoteManager> {
    const quoteManager = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.QUOTE_MANAGER}.user`, 'user')
      .where(`${TableAlias.QUOTE_MANAGER}.id = :id`, { id })
      .getOne();

    if (!quoteManager) {
      throw new NotFoundException(`Quote manager with ID ${id} not found`);
    }

    if (dto.user) {
      await this.userService.update(quoteManager.user.id, dto.user);
    }

    try {
      const updatedQuoteManager = Object.assign(quoteManager, {
        ...dto,
        user: quoteManager.user,
      });

      return await this.quoteManagerRepository.save(updatedQuoteManager);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update Quote Manager',
        error.message,
      );
    }
  }

  async remove(id: number): Promise<void> {
    const quoteManager = await this.findOne(+id);
    if (!quoteManager) {
      throw new NotFoundException(`Quote manager with ID ${id} not found`);
    }
    await this.quoteManagerRepository.remove(quoteManager);
  }

  async getDashboardSummary(user: any) {
    return this.shipmentService.getDashboardSummary(user);
  }
}
