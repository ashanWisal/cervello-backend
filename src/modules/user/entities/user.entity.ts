// src/users/entities/user.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  DeleteDateColumn,
  CreateDateColumn,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { Utils } from '../../../utils/utils';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  companyPhone: string;

  @Column()
  country: string;

  // @Column('json')
  // address: {
  //   street: string;
  //   city: string;
  //   state: string;
  //   postalCode: string;
  //   country: string;
  // };

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.password) {
      this.password = await Utils.hashPassword(this.password);
    }
  }

  // This will be changed with a reference of Role entity
  // Role will specify if its customer or any other role
  @Column()
  role: string; // 'customer', 'carrier', etc.

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;
}
