import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { AdminOnly } from '@app/shared/decorators/user-access.decorators';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { User } from '../user/entities/user.entity';
import { CreatePricingConfiguratorDto } from './dtos/create-pricing-configurator.dto';
import { UpdatePricingConfiguratorDto } from './dtos/update-pricing-configurator.dto';
import { PricingConfiguratorFilterDto } from './dtos/pricing-configurator-filter.dto';
import { PricingConfigurator } from './entities/pricing-configurator.entity';
import { PricingConfiguratorService } from './pricing-configurator.service';

@ApiTags('pricing-configurator')
@ApiBearerAuth('JWT')
@Controller('pricing-configurator')
export class PricingConfiguratorController {
  constructor(
    private readonly pricingConfiguratorService: PricingConfiguratorService,
  ) {}

  @AdminOnly()
  @Post()
  @ApiOperation({
    summary: 'Create a new pricing configuration',
    description:
      'Creates a new pricing configuration with base values, rate modifiers, and adjustments. Only one configuration per region is allowed.',
  })
  @ApiResponse({
    status: 201,
    description: 'Pricing configuration created successfully',
    type: PricingConfigurator,
  })
  @ApiResponse({
    status: 400,
    description:
      'Bad request - Validation failed or pricing configuration already exists for this region',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  async create(
    @GetUser() user: User,
    @Body() dto: CreatePricingConfiguratorDto,
  ): Promise<PricingConfigurator> {
    return await this.pricingConfiguratorService.create(user, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all pricing configurations',
    description:
      'Retrieves all pricing configurations. Filters by region if provided. If user has a region_id, returns configurations for that region.',
  })
  @ApiQuery({
    name: 'region_id',
    required: false,
    type: Number,
    description: 'Filter pricing configurations by region ID',
  })
  @ApiResponse({
    status: 200,
    description: 'List of pricing configurations retrieved successfully',
    type: [PricingConfigurator],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  async findAll(
    @GetUser() user: User,
    @Query() filterDto?: PricingConfiguratorFilterDto,
  ): Promise<PricingConfigurator[]> {
    return await this.pricingConfiguratorService.findAll(filterDto, user);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a pricing configuration by ID',
    description: 'Retrieves a specific pricing configuration by its ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Pricing configuration ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Pricing configuration retrieved successfully',
    type: PricingConfigurator,
  })
  @ApiResponse({
    status: 404,
    description: 'Pricing configuration not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  async findOne(@Param('id') id: number): Promise<PricingConfigurator> {
    return await this.pricingConfiguratorService.findOne(id);
  }

  @AdminOnly()
  @Patch(':id')
  @ApiOperation({
    summary: 'Update a pricing configuration',
    description:
      'Updates an existing pricing configuration. Validates that no duplicate region configuration exists when updating region_id.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Pricing configuration ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Pricing configuration updated successfully',
    type: PricingConfigurator,
  })
  @ApiResponse({
    status: 400,
    description:
      'Bad request - Validation failed or duplicate region configuration',
  })
  @ApiResponse({
    status: 404,
    description: 'Pricing configuration not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  async update(
    @GetUser() user: User,
    @Param('id') id: number,
    @Body() dto: UpdatePricingConfiguratorDto,
  ): Promise<PricingConfigurator> {
    return await this.pricingConfiguratorService.update(user, id, dto);
  }

  @AdminOnly()
  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a pricing configuration',
    description:
      'Soft deletes a pricing configuration by setting the deleted_at timestamp',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Pricing configuration ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Pricing configuration deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Pricing configuration not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Admin access required',
  })
  async remove(@Param('id') id: number): Promise<void> {
    return await this.pricingConfiguratorService.remove(id);
  }
}
