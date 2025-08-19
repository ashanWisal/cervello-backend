import { User } from '@app/modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ChatRoom } from './chat-room.entity';
import { ChatMessageTypeEnum } from '../enums/chat.message.enum';
import { Quotation } from './quotation.entity';

@Entity('chat_messages')
export class ChatMessage {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => ChatRoom, (chatRoom) => chatRoom.messages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'chat_room_id' })
  chat_room: ChatRoom;

  @Column({ nullable: false })
  chat_room_id: number;

  @Column({ nullable: false })
  sender_id: number;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @Column({
    type: 'enum',
    enum: ChatMessageTypeEnum,
    default: ChatMessageTypeEnum.TEXT,
  })
  type: ChatMessageTypeEnum;

  @Column('text')
  message: string;

  @Column({ nullable: true })
  document_url?: string; // Only for DOCUMENT type

  @Column({ nullable: true })
  quotation_id?: number; // Multiple messages can reference same quotation

  // Multiple messages can reference the same quotation (ManyToOne)
  @ManyToOne(() => Quotation, (quotation) => quotation.chat_messages, {
    onDelete: 'SET NULL',
    cascade: false,
    eager: false,
  })
  @JoinColumn({ name: 'quotation_id' })
  quotation?: Quotation;

  @Column({ default: false })
  is_read: boolean;

  @CreateDateColumn()
  sent_at: Date;
}
