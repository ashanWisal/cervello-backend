import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { JobStatusEnum } from '../enums/job-status.enum';
import { JobCategoryEnum } from '../enums/job-category.enum';
import { JobTypeEnum } from '../enums/job-type.enum';
import { User } from '@app/modules/user/entities/user.entity';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { JobApplicant } from './job-applicant.entity';
@Entity(TableAlias.JOB)
export class Job {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  posted_by: number;

  @ManyToOne(() => User, (user) => user.jobs, {
    eager: false,
  })
  @JoinColumn({ name: 'posted_by' })
  user: User;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ nullable: false })
  region_id?: number;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({
    type: 'enum',
    enum: JobStatusEnum,
    default: JobStatusEnum.ACTIVE,
  })
  status: JobStatusEnum;

  @Column({
    type: 'enum',
    enum: JobCategoryEnum,
    nullable: true,
  })
  job?: JobCategoryEnum;

  @Column({
    name: 'job_type',
    type: 'enum',
    enum: JobTypeEnum,
    nullable: true,
  })
  job_type?: JobTypeEnum;

  @Column({ type: 'varchar' })
  experience: string;

  @Column({ type: 'decimal', nullable: true })
  salary?: number;

  @Column({ name: 'application_start_date', type: 'date' })
  application_start_date: Date;

  @Column({ name: 'application_end_date', type: 'date' })
  application_end_date: Date;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deleted_at?: Date;

  @OneToMany(() => JobApplicant, (job_applicant) => job_applicant.job)
  applications: JobApplicant[];
}
