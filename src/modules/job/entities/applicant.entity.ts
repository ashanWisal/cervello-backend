import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { JobApplicant } from './job-applicant.entity';

@Entity(TableAlias.APPLICANT)
export class Applicant {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'varchar', length: 512, nullable: true })
  resume_url: string;

  @Column({ type: 'text', nullable: true })
  cover_letter: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date;

  @OneToMany(() => JobApplicant, (job_applicant) => job_applicant.applicant)
  applications: JobApplicant[];
}
