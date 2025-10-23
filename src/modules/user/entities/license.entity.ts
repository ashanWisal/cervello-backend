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
import { LicenseTypeEnum } from '@app/shared/enums/license-type.enum';

@Entity('licenses')
export class LicenseEntity {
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

  @Column({
    type: 'enum',
    enum: LicenseTypeEnum,
    nullable: false,
  })
  license_type: LicenseTypeEnum;

  @Column({ type: 'varchar', nullable: false })
  license_country: string;

  @Column({ type: 'varchar', nullable: true })
  license_state: string;

  @Column({ type: 'varchar', nullable: false })
  license_number: string;

  @Column({ type: 'varchar', nullable: true })
  cdl_class_type: string;

  @Column({ type: 'varchar', nullable: true })
  cdl_experience: string;

  @Column({ type: 'date', nullable: false })
  license_expiry_date: Date;

  @Column({ type: 'varchar', nullable: true })
  license_front_image: string;

  @Column({ type: 'varchar', nullable: true })
  license_back_image: string;

  @Column({ type: 'simple-array', nullable: true })
  endorsements: string[];

  @Column({ type: 'varchar', nullable: true })
  cdl_front_image: string;

  @Column({ type: 'varchar', nullable: true })
  cdl_back_image: string;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date;
}
