import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Truck } from './entities/truck.entity';
import { TruckService } from './truck.service';
import { TruckController } from './truck.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Truck])],
  providers: [TruckService],
  controllers: [TruckController],
  exports: [TruckService],
})
export class TruckModule {}
