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
import { JobStatusEnum } from '../enums/jobs-status.enum';
import { JobEnum } from '../enums/job.enum';
import { JobTypeEnum } from '../enums/job-type.enum';
import { User } from '@app/modules/user/entities/user.entity';
import { TableAlias } from '@app/database/enums/table-alias.enum';
@Entity(TableAlias.JOB)
export class Job {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  posted_by: number;

  @ManyToOne(() => User, (user) => user.jobs, {
    eager: true,
  })
  @JoinColumn({ name: 'posted_by' })
  user: User;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({
    type: 'enum',
    enum: JobStatusEnum,
    default: JobStatusEnum.ACTIVE,
  })
  status: JobStatusEnum;

  @Column({ type: 'varchar' })
  location: string;

  @Column({
    type: 'enum',
    enum: JobEnum,
    nullable: true,
  })
  job?: JobEnum;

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
}
