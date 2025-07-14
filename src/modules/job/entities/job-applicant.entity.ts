import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Job } from './job.entity';
import { Applicant } from './applicant.entity';

@Entity(TableAlias.JOB_APPLICANTS)
export class JobApplicant {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Job, (job) => job.applications, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'job_id' })
  job: Job;

  @ManyToOne(() => Applicant, (applicant) => applicant.applications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'applicant_id' })
  applicant: Applicant;

  @Column({ type: 'varchar', default: 'pending' })
  application_status: string;

  @Column({ type: 'timestamp' })
  applied_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  scheduled_at: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
