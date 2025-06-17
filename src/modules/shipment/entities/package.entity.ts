import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Shipment } from './shipment.entity';

@Entity('packages')
export class Package {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shipment_id: number;

  @ManyToOne(() => Shipment, (shipment) => shipment.packages, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'shipment_id' })
  shipment: Shipment;

  @Column()
  package_type: string;

  @Column()
  commodity: string;

  @Column('float')
  weight: number;

  @Column('float')
  length: number;

  @Column('float')
  height: number;

  @Column('float')
  volume: number;

  @Column('float')
  width: number;

  @Column()
  is_dangerous_good: boolean;

  @Column({ nullable: true })
  un_code?: string;

  @Column({ nullable: true })
  label_no?: string;

  @Column({ nullable: true })
  shipping_name?: string;

  @Column({ nullable: true })
  technical_name?: string;

  @Column({ nullable: true })
  spl_provision?: string;

  @Column({ nullable: true })
  tunnel_code?: string;

  @Column({ nullable: true })
  transport_category?: string;

  @Column()
  is_stackable: boolean;

  @Column()
  is_environmentally_hazardous: boolean;

  @Column()
  is_waste: boolean;

  @Column()
  is_limited_quantity: boolean;

  @Column()
  is_empty_uncleaned_pkg: boolean;

  @Column({ nullable: true })
  pkg_group?: string;

  @Column({ nullable: true })
  nem?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at?: Date;
}
