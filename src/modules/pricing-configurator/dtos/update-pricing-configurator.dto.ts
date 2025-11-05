import { PartialType } from '@nestjs/swagger';
import { CreatePricingConfiguratorDto } from './create-pricing-configurator.dto';

export class UpdatePricingConfiguratorDto extends PartialType(
  CreatePricingConfiguratorDto,
) {}
