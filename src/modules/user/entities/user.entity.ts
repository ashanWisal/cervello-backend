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
import { RegionEntity } from './region.entity';
import { Role } from '@app/modules/role/entities/role.entity';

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
  full_name?: string;

  @Column()
  date_of_birth?: Date;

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
