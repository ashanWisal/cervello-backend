import { Role } from '@app/modules/role/entities/role.entity';
import { TableAlias } from '@database/enums/table-alias.enum';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { hashPassword } from '@app/modules/auth/helpers/password.helper';
import { RegionEntity } from './region.entity';

@Entity(TableAlias.USER)
export class User {
  constructor(id?: number) {
    this.id = id;
  }

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password?: string;

  @Column()
  phone?: string;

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
  city?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deleted_at: Date;

  @ManyToOne(() => Role, (role) => role.users, { eager: false })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @ManyToOne(() => RegionEntity, (region) => region.users)
  @JoinColumn({ name: 'region_id' })
  region: RegionEntity;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPasswords() {
    if (this.password) {
      this.password = await hashPassword(this.password);
      console.log('Hashed:', this.password); // ✅ Debug line
    }
  }
}
