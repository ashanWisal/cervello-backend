import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PricingConfigurator } from './entities/pricing-configurator.entity';
import { PricingConfiguratorService } from './pricing-configurator.service';
import { PricingConfiguratorController } from './pricing-configurator.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PricingConfigurator])],
  providers: [PricingConfiguratorService],
  controllers: [PricingConfiguratorController],
  exports: [PricingConfiguratorService],
})
export class PricingConfiguratorModule {}
