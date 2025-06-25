import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { ShipmentOrder } from '@app/modules/shipment/entities/shipment-order.entity';

@Entity('quote_managers')
export class QuoteManager {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true })
  user_id: number;

  @OneToOne(() => User, (user) => user.quote_manager, {
    cascade: true,
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'date' })
  date_of_joining: Date;

  @Column({ type: 'varchar' })
  highest_education: string;

  @Column({ type: 'boolean' })
  is_refused_or_failed_drug_test: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  @OneToMany(
    () => ShipmentOrder,
    (shipmentOrder) => shipmentOrder.quote_manager,
  )
  shipment_orders: ShipmentOrder[];
}
