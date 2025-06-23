import { Role } from '@app/modules/role/entities/role.entity';
import { TableAlias } from '@database/enums/table-alias.enum';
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
import { RegionEntity } from './region.entity';
import { Customer } from '@modules/customer/entities/customer.entity';
import { QuoteManager } from '@modules/quote-manager/entities/quote-manager.entity';
import { Dispatcher } from '@app/modules/dispatcher/entities/dispatcher.entity';
import { HrEntity } from '@app/modules/hr/entities/hr.entity';
import { Job } from '@app/modules/job/entities/job.entity';

@Entity(TableAlias.USER)
export class User {
  constructor(id?: number) {
    this.id = id;
  }

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password?: string;

  @Column()
  role_id: number;

  @Column({ nullable: true })
  region_id?: number;

  @Column()
  phone?: string;

  @Column()
  full_name?: string;

  @Column()
  date_of_birth?: string;

  @Column()
  gender?: string;

  @Column()
  ssn?: string;

  @Column()
  city?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deleted_at: Date;

  @Column({ default: false })
  is_verified: boolean;

  @ManyToOne(() => Role, (role) => role.users, { eager: true })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToOne(() => RegionEntity, (region) => region.users)
  @JoinColumn({ name: 'region_id' })
  region: RegionEntity;

  @OneToOne(() => Customer, (customer) => customer.user)
  customer: Customer;

  @OneToOne(() => QuoteManager, (quote_manager) => quote_manager.user)
  quote_manager: QuoteManager;

  @OneToOne(() => Dispatcher, (dispatcher) => dispatcher.user)
  dispatcher: Dispatcher;

  @OneToOne(() => HrEntity, (hr) => hr.user)
  hr: HrEntity;

  @OneToMany(() => Job, (job) => job.user)
  jobs: Job[];
}
