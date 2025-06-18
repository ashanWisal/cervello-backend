import { TableAlias } from '@database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { Shipment } from '../shipment/entities/shipment.entity';
import { NegotiationEnum } from '../shipment/enums/negotiation.enum';
import { ShipmentService } from '../shipment/services/shipment.service';
import { UserService } from '../user/user.service';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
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
    private readonly shipmentRepository: Repository<Shipment>,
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
    const shipment = await this.shipmentService.findOne(shipmentId);

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    shipment.quote_amount = quote_amount;
    shipment.is_negotiating = NegotiationEnum.WAITING;

    return await this.shipmentRepository.save(shipment);
  }

  async findAll() {
    const query = this.queryBuilder().leftJoinAndSelect(
      `${TableAlias.QUOTE_MANAGER}.user`,
      'user',
    );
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
}
