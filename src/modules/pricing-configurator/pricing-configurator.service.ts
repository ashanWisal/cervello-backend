import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { CreatePricingConfiguratorDto } from './dtos/create-pricing-configurator.dto';
import { UpdatePricingConfiguratorDto } from './dtos/update-pricing-configurator.dto';
import { PricingConfiguratorFilterDto } from './dtos/pricing-configurator-filter.dto';
import { PricingConfigurator } from './entities/pricing-configurator.entity';

@Injectable()
export class PricingConfiguratorService {
  constructor(
    @InjectRepository(PricingConfigurator)
    private readonly pricingConfiguratorRepository: Repository<PricingConfigurator>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<PricingConfigurator> {
    return this.pricingConfiguratorRepository.createQueryBuilder(
      TableAlias.PRICING_CONFIGURATOR,
    );
  }

  async create(
    user: User,
    dto: CreatePricingConfiguratorDto,
  ): Promise<PricingConfigurator> {
    try {
      // Check if pricing configuration already exists for this region
      if (dto.region_id) {
        const existing = await this.queryBuilder()
          .where(`${TableAlias.PRICING_CONFIGURATOR}.region_id = :regionId`, {
            regionId: dto.region_id,
          })
          .andWhere(`${TableAlias.PRICING_CONFIGURATOR}.deleted_at IS NULL`)
          .getOne();

        if (existing) {
          throw new BadRequestException(
            'Pricing configuration already exists for this region',
          );
        }
      }

      const pricingConfig = this.pricingConfiguratorRepository.create({
        ...dto,
        created_by: user.id,
        updated_by: user.id,
      });

      return await this.pricingConfiguratorRepository.save(pricingConfig);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to create pricing configuration',
        error.message,
      );
    }
  }

  async findAll(
    filterDto?: PricingConfiguratorFilterDto,
    user?: User,
  ): Promise<PricingConfigurator[]> {
    const { region_id } = filterDto || {};

    const qb = this.queryBuilder()
      .leftJoinAndSelect(
        `${TableAlias.PRICING_CONFIGURATOR}.created_by_user`,
        'created_by_user',
      )
      .leftJoinAndSelect(
        `${TableAlias.PRICING_CONFIGURATOR}.updated_by_user`,
        'updated_by_user',
      )
      .where(`${TableAlias.PRICING_CONFIGURATOR}.deleted_at IS NULL`);

    // Filter by region_id if provided
    if (region_id) {
      qb.andWhere(`${TableAlias.PRICING_CONFIGURATOR}.region_id = :regionId`, {
        regionId: region_id,
      });
    }

    // If user has region_id, filter by user's region
    if (user?.region_id && !region_id) {
      qb.andWhere(
        `${TableAlias.PRICING_CONFIGURATOR}.region_id = :userRegionId`,
        { userRegionId: user.region_id },
      );
    }

    return qb.getMany();
  }

  async findOne(id: number): Promise<PricingConfigurator> {
    const pricingConfig = await this.queryBuilder()
      .leftJoinAndSelect(
        `${TableAlias.PRICING_CONFIGURATOR}.created_by_user`,
        'created_by_user',
      )
      .leftJoinAndSelect(
        `${TableAlias.PRICING_CONFIGURATOR}.updated_by_user`,
        'updated_by_user',
      )
      .where(`${TableAlias.PRICING_CONFIGURATOR}.id = :id`, { id })
      .andWhere(`${TableAlias.PRICING_CONFIGURATOR}.deleted_at IS NULL`)
      .getOne();

    if (!pricingConfig) {
      throw new NotFoundException(
        `Pricing configuration with ID ${id} not found`,
      );
    }

    return pricingConfig;
  }

  async findByRegion(regionId: number): Promise<PricingConfigurator | null> {
    return await this.queryBuilder()
      .where(`${TableAlias.PRICING_CONFIGURATOR}.region_id = :regionId`, {
        regionId,
      })
      .andWhere(`${TableAlias.PRICING_CONFIGURATOR}.deleted_at IS NULL`)
      .getOne();
  }

  async update(
    user: User,
    id: number,
    dto: UpdatePricingConfiguratorDto,
  ): Promise<PricingConfigurator> {
    try {
      const pricingConfig = await this.findOne(id);

      // Check if region_id is being updated and if it conflicts with existing config
      if (dto.region_id && dto.region_id !== pricingConfig.region_id) {
        const existing = await this.findByRegion(dto.region_id);
        if (existing && existing.id !== id) {
          throw new BadRequestException(
            'Pricing configuration already exists for this region',
          );
        }
      }

      Object.assign(pricingConfig, {
        ...dto,
        updated_by: user.id,
      });

      return await this.pricingConfiguratorRepository.save(pricingConfig);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to update pricing configuration',
        error.message,
      );
    }
  }

  async remove(id: number): Promise<void> {
    await this.pricingConfiguratorRepository.delete(id);
  }
}
