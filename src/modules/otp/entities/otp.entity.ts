import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { OtpTypeEnum } from '@app/shared/enums/otp-type.enum';
import { User } from '@app/modules/user/entities/user.entity';

@Entity('otps')
export class OtpEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  email: string;

  @Column({ length: 6 })
  otp_code: string;

  @Column({
    type: 'enum',
    enum: OtpTypeEnum,
  })
  otp_type: OtpTypeEnum;

  @Column({ type: 'timestamp' })
  otp_expiry_time: Date;

  @Column({ default: false })
  is_otp_used: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  created_at: Date;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updated_at: Date;

  isExpired(): boolean {
    return new Date() > this.otp_expiry_time;
  }
}
