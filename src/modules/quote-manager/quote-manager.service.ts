import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QuoteManager } from './entities/quote-manager.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { UserService } from '../user/user.service';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { UpdateQuoteManagerDto } from './dtos/update-quote-manager.dto';

@Injectable()
export class QuoteManagerService {
  constructor(
    @InjectRepository(QuoteManager)
    private readonly quoteManagerRepository: Repository<QuoteManager>,
    private readonly userService: UserService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<QuoteManager> {
    return this.quoteManagerRepository.createQueryBuilder(
      TableAlias.QUOTE_MANAGER,
    );
  }
  async create(createQuoteManagerDto: CreateQuoteManagerDto) {
    if (!createQuoteManagerDto.user) {
      throw new BadRequestException(
        'User data is required to create QuoteManager',
      );
    }

    try {
      const createdUser = await this.userService.create(
        createQuoteManagerDto.user,
      );

      const quoteManager = this.quoteManagerRepository.create({
        ...createQuoteManagerDto,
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

  async update(
    id: number,
    updateQuoteManagerDto: UpdateQuoteManagerDto,
  ): Promise<QuoteManager> {
    const quoteManager = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.QUOTE_MANAGER}.user`, 'user')
      .where(`${TableAlias.QUOTE_MANAGER}.id = :id`, { id })
      .getOne();

    if (!quoteManager) {
      throw new NotFoundException(`Quote manager with ID ${id} not found`);
    }

    try {
      if (updateQuoteManagerDto.user) {
        await this.userService.update(
          quoteManager.user.id,
          updateQuoteManagerDto.user,
        );
      }

      const updatedQuoteManager = Object.assign(quoteManager, {
        ...updateQuoteManagerDto,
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

  async remove(id: number) {
    const quoteManager = await this.findOne(id);
    return this.quoteManagerRepository.remove(quoteManager);
  }
}
