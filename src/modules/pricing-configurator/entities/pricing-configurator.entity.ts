import { TableAlias } from '@app/database/enums/table-alias.enum';
import { User } from '@app/modules/user/entities/user.entity';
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

@Entity(TableAlias.PRICING_CONFIGURATOR)
export class PricingConfigurator {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true })
  region_id: number;

  @Column({ type: 'int' })
  created_by: number;

  @ManyToOne(() => User, { cascade: false, eager: false })
  @JoinColumn({ name: 'created_by' })
  created_by_user: User;

  @Column({ type: 'int', nullable: true })
  updated_by: number;

  @ManyToOne(() => User, { cascade: false, eager: false })
  @JoinColumn({ name: 'updated_by' })
  updated_by_user: User;

  // Base Values
  @Column({
    name: 'base_rate',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  baseRate: number;

  @Column({
    name: 'base_volume',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  baseVolume: number;

  @Column({
    name: 'base_weight',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  baseWeight: number;

  @Column({
    name: 'base_distance',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  baseDistance: number;

  // Rate Modifiers
  @Column({
    name: 'small_item_rate',
    type: 'decimal',
    precision: 10,
    scale: 6,
    default: 0,
  })
  smallItemRate: number;

  @Column({
    name: 'large_item_rate',
    type: 'decimal',
    precision: 10,
    scale: 6,
    default: 0,
  })
  largeItemRate: number;

  @Column({
    name: 'large_size_threshold',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  largeSizeThreshold: number;

  @Column({
    name: 'weight_rate',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  weightRate: number;

  @Column({
    name: 'distance_rate',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  distanceRate: number;

  // Adjustments
  @Column({ name: 'vat', type: 'decimal', precision: 5, scale: 2, default: 0 })
  vat: number;

  @Column({
    name: 'volume_discount',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  volumeDiscount: number;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date;
}
