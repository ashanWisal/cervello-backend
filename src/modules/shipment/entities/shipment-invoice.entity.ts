import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ShipmentOrder } from './shipment-order.entity';

@Entity(TableAlias.INVOICE)
export class Invoice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'decimal' })
  total_amount: number;

  @Column({ type: 'timestamp' })
  invoice_date: Date;

  @OneToOne(() => ShipmentOrder, (shipment_order) => shipment_order.invoice, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'shipment_order_id' })
  shipment_order: ShipmentOrder;
}
