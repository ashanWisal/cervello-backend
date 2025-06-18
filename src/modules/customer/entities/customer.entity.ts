// src/customer/entities/customer.entity.ts
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { Shipment } from '@app/modules/shipment/entities/shipment.entity';
import { User } from '@app/modules/user/entities/user.entity';
import { IsOptional } from 'class-validator';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';

@Entity(TableAlias.CUSTOMER)
export class Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  usdot: string;

  @Column({ nullable: true })
  @IsOptional()
  ein: string;

  @Column({ nullable: true })
  @IsOptional()
  company_name: string;

  @Column({ nullable: true })
  @IsOptional()
  business_name: string;

  @Column({ unique: true, nullable: true })
  company_email: string;

  @Column({ nullable: true })
  @IsOptional()
  company_phone: string;

  @Column({ nullable: true })
  @IsOptional()
  business_type: string;

  @Column({ nullable: true })
  @IsOptional()
  tax_id: string;

  @Column({ nullable: true })
  @IsOptional()
  entity_type: string;

  @Column({ nullable: true })
  @IsOptional()
  website: string;

  @Column({ nullable: true })
  @IsOptional()
  location: string;

  @Column({ nullable: true, default: false })
  billing_same_as_location: boolean;

  @Column({ nullable: true })
  @IsOptional()
  billing_location: string;

  @OneToMany(() => Shipment, (shipment) => shipment.customer)
  shipments: Shipment[];

  @OneToOne(() => User, { cascade: false, eager: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: false })
  user_id: number;
}
