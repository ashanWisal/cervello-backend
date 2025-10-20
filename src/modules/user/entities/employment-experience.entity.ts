import { TableAlias } from '@database/enums/table-alias.enum';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity(TableAlias.EMPLOYMENT_EXPERIENCE)
export class EmploymentExperience {
  constructor(id?: number) {
    this.id = id;
  }

  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @Column()
  position: string;

  @Column()
  employer: string;

  @Column()
  country: string;

  @Column()
  city: string;

  @Column({ type: 'date' })
  start_date: Date;

  @Column({ type: 'date', nullable: true })
  end_date?: Date;

  @Column({ type: 'boolean' })
  is_present: boolean;

  @Column({ type: 'varchar', nullable: true })
  reason_for_leaving?: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deleted_at?: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.employment_experiences)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
