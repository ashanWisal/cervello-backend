import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import { User } from '@app/modules/user/entities/user.entity';
import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { DrugTestEnum } from '@app/shared/enums/drug-test.enum';

@Entity('drug_tests')
export class DrugTestEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => User, (user) => user.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: UserRoleEnum,
  })
  user_role: UserRoleEnum;

  @Column({ type: 'boolean', default: false })
  is_released_or_failed_drug_test: boolean;

  @Column({ type: 'boolean', nullable: true })
  drug_test_positive_results?: boolean;

  @Column({ type: 'text', nullable: true })
  drug_test_explanation?: string;

  @Column({ type: 'varchar', nullable: true })
  drug_test_employer_at_that_time?: string;

  @Column({ type: 'date', nullable: true })
  drug_test_date_of_incident?: Date;

  @Column({
    type: 'enum',
    enum: DrugTestEnum,
    nullable: true,
  })
  drug_test_type_of_test?: DrugTestEnum;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date;
}
