import { Shipment } from '@app/modules/shipment/entities/shipment.entity';
import { User } from '@app/modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ChatMessage } from './chat-message.entity';
import { ChatRoom } from './chat-room.entity';
import { QuotationStatus } from '../enums/quotation.status.enum';

@Entity('quotations')
export class Quotation {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => Shipment, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'shipment_id' })
  shipment: Shipment;

  @Column({ nullable: true })
  shipment_id: number;

  @ManyToOne(() => ChatRoom, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'chat_room_id' })
  chat_room: ChatRoom;

  @Column({ nullable: true })
  chat_room_id: number;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by_user_id' })
  created_by_user: User;

  @Column({ nullable: true })
  created_by_user_id: number;

  @OneToMany(() => ChatMessage, (message) => message.quotation)
  chat_messages: ChatMessage[];

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'int', default: 1 })
  version: number;

  @Column({
    type: 'enum',
    enum: QuotationStatus,
    default: QuotationStatus.PENDING,
  })
  status: QuotationStatus;

  @Column({ type: 'boolean', default: false })
  is_accepted: boolean;

  @Column({ type: 'boolean', default: false })
  is_expired: boolean;

  @Column({ type: 'timestamp', nullable: true })
  expires_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  accepted_at: Date;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'accepted_by_user_id' })
  accepted_by_user: User;

  @Column({ nullable: true })
  accepted_by_user_id: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
