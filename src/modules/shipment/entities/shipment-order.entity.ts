import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import { QuoteManager } from '@app/modules/quote-manager/entities/quote-manager.entity';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('shipment_orders')
export class ShipmentOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shipment_id: number;

  @Column({ nullable: true })
  dispatcher_id: number;

  @Column()
  quotation_manager_id: number;

  @ManyToOne(
    () => QuoteManager,
    (quote_manager) => quote_manager.shipment_orders,
    { eager: false },
  )
  @JoinColumn({ name: 'quotation_manager_id' })
  quote_manager: QuoteManager;

  @Column({ nullable: true })
  driver_id: number;

  @Column({ nullable: true })
  assignee_id: number;

  @Column({
    type: 'enum',
    enum: DriverTypeEnum,
    nullable: true,
  })
  assigned_driver_type: DriverTypeEnum;

  @Column({
    type: 'enum',
    enum: DeliveryStatusEnum,
    default: DeliveryStatusEnum.PENDING,
  })
  delivery_status: DeliveryStatusEnum;

  @Column({
    type: 'enum',
    enum: DeliveryStatusEnum,
    default: DeliveryStatusEnum.PENDING,
  })
  order_status: DeliveryStatusEnum;

  @Column({ type: 'timestamp', nullable: true })
  dispatched_date: Date;

  @Column({ type: 'timestamp', nullable: true })
  estimated_delivery_date: Date;

  @Column({ nullable: true })
  mode_of_transport: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date;

  @Column({ nullable: true })
  truck_id: number;
}
