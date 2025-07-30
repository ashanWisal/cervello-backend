import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '@modules/user/entities/user.entity';

@Entity('employment_eligibility_questions')
export class EmploymentEligibilityQuestion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @OneToMany(
    () => EmploymentEligibilityQuestion,
    (eligibility) => eligibility.user,
  )
  employmentEligibilityQuestions: EmploymentEligibilityQuestion[];
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  user_role: string;

  @Column()
  country_origin: string;
  @Column()
  is_able_to_work_in_usa: boolean;

  @Column()
  is_able_to_work_abroad: boolean;

  @Column()
  is_able_to_pass_employment_urinalysis: boolean;

  @Column()
  have_any_medical_condition_disturbing_for_job: boolean;

  @Column()
  have_clean_driving_record: boolean;

  @Column()
  is_able_to_lift_50lbs: boolean;

  @Column()
  is_able_to_sit_for_long_period: boolean;

  @Column()
  is_able_to_read_write_speak_english: boolean;

  @Column()
  is_willing_to_work_in_night_or_irregular: boolean;

  @Column()
  is_having_experience_with_hazardous_materials: boolean;

  @Column()
  is_having_experience_with_refrigerated_transportation: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date | null;
}
