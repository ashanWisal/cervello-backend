// src/customer/entities/customer.entity.ts
import { Type } from '@app/modules/type/entities/type.entity';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(() => Type, (type) => type.category, { cascade: true })
  types: Type[];
}
