// src/customer/entities/customer.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
} from 'typeorm';

import { User } from 'src/modules/user/entities/user.entity';

@Entity()
export class Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.customers, { eager: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  usdot: string;

  @Column()
  ein: string;

  @Column()
  company_name: string;

  @Column()
  business_name: string;

  @Column({unique: true})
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
  password: string;

  @Column()
  location: string;

  @Column({ default: false })
  billing_same_as_location: boolean;

  @Column({ nullable: true })
  billing_location: string;
}