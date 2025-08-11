import { User } from '@app/modules/user/entities/user.entity';
import { TableAlias } from '@database/enums/table-alias.enum';
import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity(TableAlias.DOCUMENT)
export class DocumentEntity {
  constructor(id?: number) {
    this.id = id;
  }

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true })
  private user_id?: number;
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ nullable: true })
  documentable_id?: number;

  @Column({ nullable: true })
  documentable_type?: string;

  @Column({
    type: 'enum',
    enum: DocumentTypeEnum,
  })
  type: DocumentTypeEnum;

  @Column({ nullable: true })
  name?: string;

  @Column()
  path: string;

  @Column({ nullable: true })
  description?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
