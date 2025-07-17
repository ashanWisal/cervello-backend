// src/customer/entities/customer.entity.ts
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { User } from '@app/modules/user/entities/user.entity';
import { IsOptional } from 'class-validator';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity(TableAlias.ADMIN)
export class Admin {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: false, default: true })
  is_active: boolean;

  @Column({ nullable: false, default: false })
  @IsOptional()
  is_admin: boolean;

  @OneToOne(() => User, { cascade: false, eager: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: false })
  user_id: number;

  @Column({ nullable: true })
  added_by: number;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date;
}
