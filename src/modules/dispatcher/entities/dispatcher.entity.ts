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
  ManyToOne,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { ShipmentOrder } from '@app/modules/shipment/entities/shipment-order.entity';

@Entity(TableAlias.DISPATCHER)
export class Dispatcher {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: false })
  user_id: number;

  @OneToOne(() => User, (user) => user.dispatcher, {
    cascade: true,
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'int', nullable: false, default: 1 })
  created_by: number;

  @ManyToOne(() => User, (user) => user.created_dispatchers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'created_by' })
  created_by_user: User;

  @Column({ type: 'date' })
  date_of_joining: Date;

  @Column({ type: 'varchar', nullable: true })
  highest_education: string | null;

  @Column({ type: 'boolean' })
  is_refused_or_failed_drug_test: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  @OneToMany(() => ShipmentOrder, (shipment_order) => shipment_order.dispatcher)
  shipment_orders: ShipmentOrder[];
}
