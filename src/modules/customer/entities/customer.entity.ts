// src/customer/entities/customer.entity.ts
import { User } from '@app/modules/user/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  OneToOne,
} from 'typeorm';


@Entity()
export class Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => User, (user) => user.id)
  @JoinColumn()
  user_id: User;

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
  password: string;

  @Column()
  location: string;

  @Column({ default: false })
  billing_same_as_location: boolean;

  @Column({ nullable: true })
  billing_location: string;
}
