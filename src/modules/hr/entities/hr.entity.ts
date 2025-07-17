import { TableAlias } from '@app/database/enums/table-alias.enum';
import { User } from '@app/modules/user/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  OneToOne,
  ManyToOne,
} from 'typeorm';

@Entity(TableAlias.HR)
export class HrEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  user_id: number;

  @OneToOne(() => User, (user) => user.hr, {
    cascade: true,
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'int', nullable: true })
  created_by: number;

  @ManyToOne(() => User, (user) => user.created_hrs, {
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'created_by' })
  created_by_user: User;

  @Column({ type: 'date' })
  date_of_joining: string;

  @Column({ type: 'varchar' })
  highest_education: string;

  @Column({ type: 'boolean' })
  is_refused_or_failed_drug_test: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date | null;
}
