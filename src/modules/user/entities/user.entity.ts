import { Dispatcher } from '@app/modules/dispatcher/entities/dispatcher.entity';
import { HrEntity } from '@app/modules/hr/entities/hr.entity';
import { Job } from '@app/modules/job/entities/job.entity';
import { Role } from '@app/modules/role/entities/role.entity';
import { Truck } from '@app/modules/truck/entities/truck.entity';
import { TableAlias } from '@database/enums/table-alias.enum';
import { Customer } from '@modules/customer/entities/customer.entity';
import { QuoteManager } from '@modules/quote-manager/entities/quote-manager.entity';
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
import { Admin } from '@app/modules/admin/entities/admin.entity';
import { Driver } from '@app/modules/driver/entities/driver.entity';
import { Applicant } from '@app/modules/job/entities/applicant.entity';
import { DocumentEntity } from '@app/modules/document/entities/document.entity';
import { LicenseEntity } from './license.entity';
import { EmploymentEligibilityQuestion } from './employment-eligibility-questions.entity';
import { EmploymentExperience } from './employment-experience.entity';

@Entity(TableAlias.USER)
export class User {
  constructor(id?: number) {
    this.id = id;
  }

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  security_level: string;

  @Column({ default: true })
  is_active: boolean;

  @Column({ nullable: true })
  job_title: string;

  @Column()
  password?: string;

  @Column()
  role_id: number;

  @Column({ nullable: false })
  region_id?: number;

  @Column()
  phone?: string;

  @Column()
  full_name?: string;

  @Column({ nullable: true })
  date_of_birth?: string;

  @Column()
  gender?: string;

  @Column()
  ssn?: string;

  @Column()
  city?: string;

  @Column({ nullable: true, length: 255 })
  terminate_reason?: string;

  @Column({ nullable: true, length: 20 })
  zip_code?: string;

  @Column({ nullable: true, length: 255 })
  street_address?: string;

  @Column({ nullable: true, length: 100 })
  state?: string;

  @Column({ nullable: true, length: 255 })
  citizenship_country?: string;

  @Column({ nullable: true, length: 255 })
  residence_country?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deleted_at: Date;

  @Column({ nullable: true })
  terminated_at?: string;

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

  @OneToMany(() => Dispatcher, (dispatcher) => dispatcher.created_by_user)
  created_dispatchers: Dispatcher[];

  @OneToMany(
    () => QuoteManager,
    (quote_manager) => quote_manager.created_by_user,
  )
  created_quote_managers: QuoteManager[];

  @OneToOne(() => Applicant, (applicant) => applicant.user)
  applicant: Applicant;

  @OneToOne(() => Driver, (driver) => driver.user)
  driver: Driver;

  @OneToOne(() => HrEntity, (hr) => hr.user)
  hr: HrEntity;

  @OneToOne(() => Admin, (admin) => admin.user)
  admin: Admin;

  @OneToMany(() => Job, (job) => job.user)
  jobs: Job[];

  @OneToMany(() => Truck, (truck) => truck.created_by_user)
  created_trucks: Truck[];

  @OneToMany(() => Truck, (truck) => truck.updated_by_user)
  updated_trucks: Truck[];

  @OneToMany(() => HrEntity, (hr) => hr.created_by_user)
  created_hrs: HrEntity[];

  @OneToMany(() => Driver, (driver) => driver.created_by_user)
  created_drivers: Driver[];

  @OneToMany(() => DocumentEntity, (document) => document.user)
  documents: DocumentEntity[];

  @OneToMany(() => LicenseEntity, (license) => license.user)
  licenses: LicenseEntity[];

  @OneToMany(() => EmploymentEligibilityQuestion, (question) => question.user)
  employment_eligibility_questions: EmploymentEligibilityQuestion[];

  @OneToMany(() => EmploymentExperience, (experience) => experience.user)
  employment_experiences: EmploymentExperience[];
}
