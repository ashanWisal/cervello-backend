// src/users/entities/user.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  BeforeInsert,
  BeforeUpdate,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { Utils } from '../../../shared/classses/password';
import { Origin } from './origin.entity';
import { Role } from './role.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  phone: string;

  @Column()
  full_name: string;

  @Column()
  date_of_birth: Date;

  @Column()
  gender: string;

  // Social Security Number
  @Column()
  ssn: string;

  @Column()
  country: string;

  @Column()
  city: string;

  @Column()
  test: string;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password) {
      this.password = await Utils.hashPassword(this.password);
    }
  }

  @ManyToOne(() => Role, (role) => role.users)
  role: Role;

  @ManyToOne(() => Origin, (origin) => origin.users)
  origin: Origin;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
