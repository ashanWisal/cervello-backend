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
import { AvailabilityStatusEnum } from '../enums/availability-status.enum';
import { TrailerTypeEnum } from '../enums/trailer-type.enum';
import { TransmissionEnum } from '../enums/transmission.enum';
import { TruckTypeEnum } from '../enums/truck-type.enum';

@Entity(TableAlias.TRUCK)
export class Truck {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  created_by: number;

  @ManyToOne(() => User, { cascade: false, eager: false })
  @JoinColumn({ name: 'created_by' })
  created_by_user: User;

  @Column({ nullable: true })
  updated_by: number;

  @ManyToOne(() => User, { cascade: false, eager: false })
  @JoinColumn({ name: 'updated_by' })
  updated_by_user: User;

  @Column({ nullable: true })
  assigned_driver_id: number;

  @Column({ type: 'enum', enum: TruckTypeEnum })
  truck_type: TruckTypeEnum;

  @Column({ type: 'enum', enum: TrailerTypeEnum })
  trailer_type: TrailerTypeEnum;

  @Column({ type: 'enum', enum: TransmissionEnum })
  transmission: TransmissionEnum;

  @Column({ type: 'enum', enum: AvailabilityStatusEnum })
  availability_status: AvailabilityStatusEnum;

  @Column()
  truck_reg_no: string;

  @Column({ nullable: true })
  interior_unit: string;

  @Column({ type: 'decimal', nullable: true })
  interior_length: number;

  @Column({ type: 'decimal', nullable: true })
  interior_width: number;

  @Column({ type: 'decimal', nullable: true })
  interior_height: number;

  @Column({ nullable: true })
  exterior_unit: string;

  @Column({ type: 'decimal', nullable: true })
  exterior_length: number;

  @Column({ type: 'decimal', nullable: true })
  exterior_width: number;

  @Column({ type: 'decimal', nullable: true })
  exterior_height: number;

  @Column()
  make: string;

  @Column()
  model: string;

  @Column()
  year: number;

  @Column({ default: false })
  is_drop_trailer: boolean;

  @Column({ default: false })
  has_chains: boolean;

  @Column({ default: false })
  has_doubles: boolean;

  @Column({ default: false })
  is_lift_gate: boolean;

  @Column({ default: false })
  has_traps: boolean;

  @Column({ default: false })
  has_carbon_complaint: boolean;

  @Column({ default: false })
  is_company_vehicle: boolean;

  @Column({ default: false })
  is_conestoga: boolean;

  @Column({ default: false })
  can_float: boolean;

  @Column({ default: false })
  has_material_equipment: boolean;

  @Column({ default: false })
  has_sand_blower: boolean;

  @Column({ type: 'text', nullable: true })
  other: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date;
}
