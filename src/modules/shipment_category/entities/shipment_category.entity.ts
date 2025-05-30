// src/customer/entities/customer.entity.ts
import { ShipmentType } from '@app/modules/shipment_type/entities/shipment_type.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity('shipment_categories')
export class ShipmentCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => ShipmentType, (type) => type.shipment_category, {
    cascade: true,
  })
  shipment_types: ShipmentType[];
}
