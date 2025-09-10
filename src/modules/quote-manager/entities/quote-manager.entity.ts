import { Shipment } from '@app/modules/shipment/entities/shipment.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { TableAlias } from '@app/database/enums/table-alias.enum';

@Entity(TableAlias.QUOTE_MANAGER)
export class QuoteManager {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: false })
  user_id: number;

  @OneToOne(() => User, (user) => user.quote_manager, {
    cascade: true,
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'int', nullable: false, default: 1 })
  created_by: number;

  @ManyToOne(() => User, (user) => user.created_quote_managers, {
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

  @OneToMany(() => Shipment, (shipment) => shipment.quote_manager)
  shipments: Shipment[];
}
