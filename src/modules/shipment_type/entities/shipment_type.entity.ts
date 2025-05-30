import { ShipmentCategory } from '@app/modules/shipment_category/entities/shipment_category.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity('shipment_types')
export class ShipmentType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @ManyToOne(() => ShipmentCategory)
  @JoinColumn({ name: 'shipment_category_id' })
  shipment_category: ShipmentCategory;
}
