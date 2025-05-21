import { Role } from '@app/modules/role/entities/role.entity';
import { TableAlias } from '@database/enums/table-alias.enum';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Customer } from 'src/modules/customer/entities/customer.entity';
import { RegionEntity } from './region.entity';

@Entity(TableAlias.USER)
export class UserEntity {
  constructor(id?: number) {
    this.id = id;
  }

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email?: string;

  @Column()
  password?: string;

  @Column()
  phone?: string;

  @Column()
  user_type?: string;

  @Column()
  full_name?: string;

  @Column()
  date_of_birth?: string;

  @Column()
  gender?: string;

  // Social Security Number
  @Column()
  ssn?: string;

  @Column()
  country?: string;

  @Column()
  city?: string;

  @Column()
  test?: string;

  
  @OneToMany(() => Customer, (customer) => customer.user)
  customers: Customer[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deleted_at: Date;

  @ManyToOne(() => Role, (role) => role.users, { eager: false })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToOne(() => RegionEntity, (region) => region.users)
  @JoinColumn({ name: 'region_id' })
  region: RegionEntity;
}
