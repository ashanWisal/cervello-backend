import { Dispatcher } from '@app/modules/dispatcher/entities/dispatcher.entity';
import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Shipment } from './shipment.entity';
import { Invoice } from './shipment-invoice.entity';
import { Driver } from '@app/modules/driver/entities/driver.entity';
import { Truck } from '@app/modules/truck/entities/truck.entity';
import { AssigneeStatusEnum } from '../enums/assginee-status.enum';

@Entity('shipment_orders')
export class ShipmentOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shipment_id: number;

  @OneToOne(() => Shipment, { cascade: false, eager: false })
  @JoinColumn({ name: 'shipment_id' })
  shipment: Shipment;

  @Column({ nullable: true })
  dispatcher_id: number;

  @ManyToOne(() => Dispatcher, (dispatcher) => dispatcher.shipment_orders, {
    eager: false,
  })
  @JoinColumn({ name: 'dispatcher_id' })
  dispatcher: Dispatcher;

  @Column({ nullable: true })
  driver_id: number;

  @ManyToOne(() => Driver, { nullable: true })
  @JoinColumn({ name: 'driver_id' })
  driver: Driver;

  @Column({ nullable: true })
  assignee_id: number;

  @Column({
    type: 'enum',
    enum: AssigneeStatusEnum,
    default: AssigneeStatusEnum.PENDING,
  })
  assignee_status: AssigneeStatusEnum;

  @ManyToOne(() => Driver, { nullable: true })
  @JoinColumn({ name: 'assignee_id' })
  assignee: Driver;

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

  @Column({ nullable: true })
  tracking_id: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  issues: string;

  @Column({ type: 'text', nullable: true })
  receipt: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date;

  @Column({ nullable: true })
  truck_id: number;

  @ManyToOne(() => Truck, { nullable: true })
  @JoinColumn({ name: 'truck_id' })
  truck: Truck;

  @OneToOne(() => Invoice, (invoice) => invoice.shipment_order)
  invoice: Invoice;
}
