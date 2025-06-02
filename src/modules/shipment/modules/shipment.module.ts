import { Module } from '@nestjs/common';
import { ShipmentController } from '../controllers/shipment.controller';
import { ShipmentService } from '../services/shipment.service';

@Module({
  providers: [ShipmentService],
  controllers: [ShipmentController],
})
export class ShipmentModule {}
