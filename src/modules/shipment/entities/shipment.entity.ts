import { TableAlias } from '@app/database/enums/table-alias.enum';
import { Customer } from '@app/modules/customer/entities/customer.entity';
import { RegionEntity } from '@app/modules/user/entities/region.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { NegotiationStateEnum } from '../enums/negotiation-state.enum';
import { NegotiationEnum } from '../enums/negotiation-status.enum';
import { Package } from './package.entity';
import { QuoteManager } from '@app/modules/quote-manager/entities/quote-manager.entity';
import { ShipmentOrder } from './shipment-order.entity';
import { ChatRoom } from '@app/modules/chat/entities/chat-room.entity';
import { Quotation } from '@app/modules/chat/entities/quotation.entity';

@Entity(TableAlias.SHIPMENT)
export class Shipment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: false })
  pickup_country_id: number;

  @Column({ nullable: true })
  quotation_manager_id: number;

  @ManyToOne(() => QuoteManager, (quote_manager) => quote_manager.shipments, {
    eager: false,
  })
  @JoinColumn({ name: 'quotation_manager_id' })
  quote_manager: QuoteManager;

  @OneToOne(() => ChatRoom, (chatRoom) => chatRoom.shipment)
  chat_room: ChatRoom;

  @Column({ type: 'int', nullable: false })
  drop_off_country_id: number;

  @Column({ nullable: true })
  reference_number: string;

  @Column({ nullable: true })
  pickup_location: string;

  @Column({ nullable: true })
  drop_off_location: string;

  @Column({ nullable: true })
  pickup_company_name: string;

  @Column({ nullable: true })
  drop_off_company_name: string;

  @Column({ nullable: false })
  total_pieces: number;

  @Column({ type: 'decimal', nullable: false })
  total_weight: number;

  @Column({ type: 'decimal', nullable: true })
  width: number;

  @Column({ type: 'decimal', nullable: false })
  total_volume: number;

  @Column({ type: 'decimal', nullable: false })
  loading_meters: number;

  @Column({ type: 'decimal', nullable: true })
  total_estimated_price: number;

  @Column({ type: 'timestamp', nullable: true })
  pickup_date: Date;

  @Column({ type: 'timestamp', nullable: true })
  delivery_date: Date;

  @Column({ type: 'decimal', nullable: true })
  quote_amount: number;

  @Column({ type: 'decimal', nullable: true })
  accessorial_charges: number;

  @Column({ type: 'decimal', nullable: true })
  total_amount: number;

  @Column({ type: 'decimal', nullable: true })
  tax: number;

  @Column({ nullable: true })
  pickup_port: string;

  @Column({ nullable: true })
  drop_off_port: string;

  @Column({ nullable: true })
  shipper_name: string;

  @Column({ nullable: true })
  shipper_phone: string;

  @Column({ nullable: true })
  shipper_email: string;

  @Column({ nullable: true })
  receiver_name: string;

  @Column({ nullable: true })
  receiver_phone: string;

  @Column({ nullable: true })
  receiver_email: string;

  @Column({ nullable: true })
  mode_of_transit: string;

  @Column({ nullable: true })
  shipping_container_type: string;

  @Column({
    type: 'enum',
    enum: NegotiationStateEnum,
    default: NegotiationStateEnum.PENDING,
  })
  negotiation_state: NegotiationStateEnum;

  @Column({
    type: 'enum',
    enum: NegotiationEnum,
    default: NegotiationEnum.SUBMITTED,
  })
  negotiating_status: NegotiationEnum;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at: Date;

  @Column({ type: 'int', nullable: false })
  shipment_type_id: number;

  @Column({ type: 'int', nullable: true }) //Extra
  shipment_category_id: number;

  @Column({ type: 'int', nullable: false })
  customer_id: number;

  @Column({ type: 'int', nullable: true })
  shipment_order_id: number;

  @ManyToOne(() => RegionEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pickup_country_id' })
  pickup_region: RegionEntity;

  @ManyToOne(() => RegionEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'drop_off_country_id' })
  drop_off_region: RegionEntity;

  @ManyToOne(() => Customer, (customer) => customer.shipments, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @OneToMany(() => Package, (pkg) => pkg.shipment)
  packages: Package[];

  @OneToOne(() => ShipmentOrder, (shipment_order) => shipment_order.shipment)
  shipment_order: ShipmentOrder;

  @OneToMany(() => Quotation, (quotation) => quotation.shipment)
  quotations: Quotation[];
}
