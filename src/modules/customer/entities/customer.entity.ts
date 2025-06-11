// src/customer/entities/customer.entity.ts
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { Shipment } from '@app/modules/shipment/entities/shipment.entity';
import { User } from '@app/modules/user/entities/user.entity';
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

  @Column()
  usdot: string;

  @Column()
  ein: string;

  @Column()
  company_name: string;

  @Column()
  business_name: string;

  @Column({ unique: true })
  company_email: string;

  @Column()
  company_phone: string;

  @Column()
  business_type: string;

  @Column()
  tax_id: string;

  @Column()
  entity_type: string;

  @Column()
  website: string;

  @Column()
  location: string;

  @Column({ default: false })
  billing_same_as_location: boolean;

  @Column({ nullable: true })
  billing_location: string;

  @OneToMany(() => Shipment, (shipment) => shipment.customer)
  shipments: Shipment[];

  @OneToOne(() => User, (user) => user.customer, {
    cascade: true,
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
