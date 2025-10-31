import { DriverAvailabiityEnum } from '@app/modules/driver/Enums/driver-availability';
import { DriverEntityTypeEnum } from '@app/modules/driver/Enums/driver-entity-type.enum';
import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import { User } from '@modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('drivers')
export class Driver {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  user_id: number;

  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'int', nullable: true })
  approved_by_id: number;

  @OneToOne(() => User)
  @JoinColumn({ name: 'approved_by_id' })
  approved_by_user: User;

  // Driver(partner) will be utilizing this field for adding new driver under it
  @Column({ type: 'int', nullable: false })
  created_by_id: number;

  @ManyToOne(() => User, (user) => user.created_drivers, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'created_by_id' })
  created_by_user: User;

  @Column({ type: 'enum', enum: DriverTypeEnum, nullable: false })
  driver_type: DriverTypeEnum;

  @Column({ type: 'enum', enum: DriverAvailabiityEnum })
  availability_status: DriverAvailabiityEnum;

  @Column({ type: 'boolean', default: false })
  is_partner: boolean;

  @Column({ type: 'boolean', nullable: true })
  having_sayrate_business: boolean;

  @Column({ type: 'varchar', nullable: true })
  dot_number: string;

  @Column({ type: 'varchar', nullable: true })
  mc_number: string;

  @Column({ type: 'enum', enum: DriverEntityTypeEnum })
  entity_type: DriverEntityTypeEnum;

  @Column({ type: 'varchar', nullable: true })
  ddb_number: string;

  @Column({ type: 'varchar', nullable: true })
  mc_authority_number: string;

  @Column({ type: 'varchar', nullable: true })
  scae: string;

  @Column({ type: 'varchar', nullable: true })
  fedral_id: string;

  @Column({ type: 'varchar', nullable: true })
  surety_company: string;

  @Column({ type: 'varchar', nullable: true })
  police_number: string;

  @Column({ type: 'varchar', nullable: true })
  emergency_contact_name: string;

  @Column({ type: 'varchar', nullable: true })
  emergency_contact_number: string;

  @Column({ type: 'varchar', nullable: true })
  emergency_contact_relation: string;

  @Column({ type: 'varchar', nullable: true })
  highest_level_of_education: string;

  @Column({ type: 'varchar', nullable: true })
  language_proficiency: string;

  @Column({ type: 'varchar', nullable: true })
  type_of_max_motor_vehicle_record: string;

  @Column({ type: 'int', nullable: true })
  no_of_years_max_motor_vehicle_record: number;

  @Column({ type: 'boolean' })
  is_released_or_failed_drug_test: boolean;

  @Column({ type: 'boolean', default: false })
  is_partner_with_cervello: boolean;

  @Column({ type: 'boolean', default: false })
  is_approved: boolean;

  @Column({ type: 'boolean', default: false })
  is_company_employee: boolean;

  @Column({ type: 'boolean', default: false })
  is_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_able_to_Work_in_USA: boolean;

  @Column({ type: 'boolean', default: false })
  is_able_to_Work_abroad: boolean;

  @Column({ type: 'boolean', default: false })
  can_handle_endorsement_hazardous_material: boolean;

  @Column({ type: 'boolean', default: false })
  can_handle_endorsement_tank_vehicles: boolean;

  @Column({ type: 'boolean', default: false })
  can_handle_endorsement_passengers_vehicle: boolean;

  @Column({ type: 'boolean', default: false })
  can_handle_endorsement_school_bus: boolean;

  @Column({ type: 'boolean', default: false })
  can_handle_endorsement_double_type_trailers: boolean;

  @Column({ type: 'boolean', default: false })
  can_handle_endorsement_tank_and_hazardous: boolean;

  @Column({ type: 'boolean', default: false })
  can_handle_endorsement_mammal: boolean;

  @Column({ type: 'boolean', default: false })
  can_handle_endorsement_automatic: boolean;

  @Column({ type: 'varchar', nullable: true })
  business_registration_number: string;

  @Column({ type: 'varchar', nullable: true })
  operating_authority_number: string;

  @Column({ type: 'varchar', nullable: true })
  insurance_proof: string;

  @Column({ type: 'varchar', nullable: true })
  vehicle_registration: string;

  @Column({ type: 'varchar', nullable: true })
  maintenance_logs: string;

  @Column({ type: 'varchar', nullable: true })
  lease_agreement: string;

  @Column({ type: 'varchar', nullable: true })
  company_name: string;

  @Column({ type: 'varchar', nullable: true })
  employment_eligibility_form: string;

  @Column({ type: 'varchar', nullable: true })
  payroll_form: string;

  @Column({ type: 'tinyint', nullable: true })
  mvr_check?: number;

  @Column({ type: 'varchar', nullable: true })
  mvr_doc?: string;

  @Column({ type: 'tinyint', nullable: true })
  drug_concent_check?: number;

  @Column({ type: 'varchar', nullable: true })
  drug_concent_doc?: string;

  @Column({ type: 'varchar', nullable: true })
  medical_card?: string;

  @Column({ type: 'date', nullable: true })
  medical_card_expiry?: Date;

  @Column({ type: 'text', nullable: true })
  equipment_experience?: string;

  @Column({ type: 'varchar', nullable: true })
  insurance_provider?: string;

  @Column({ type: 'varchar', nullable: true })
  fuel_tax_registration?: string;

  @Column({ type: 'varchar', nullable: true })
  authority_number?: string;

  @Column({ type: 'varchar', nullable: true })
  national_id?: string;

  @Column({ type: 'varchar', nullable: true })
  vehicle_roster?: string;

  @Column({ type: 'varchar', nullable: true })
  w9_form?: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deleted_at: Date;
}
