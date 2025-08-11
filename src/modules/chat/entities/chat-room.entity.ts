import { User } from '@app/modules/user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ChatMessage } from './chat-message.entity';
import { ChatRoomParticipant } from './chat-room-participants.entity';
import { Shipment } from '@app/modules/shipment/entities/shipment.entity';

@Entity('chat_rooms')
export class ChatRoom {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ default: true })
  is_private: boolean;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  created_by_user: User;

  @CreateDateColumn()
  created_at: Date;

  @OneToOne(() => Shipment, (shipment) => shipment.chat_room, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'shipment_id' })
  shipment: Shipment;

  @Column({ nullable: true })
  shipment_id: number;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => ChatRoomParticipant, (participant) => participant.chat_room)
  participants: ChatRoomParticipant[];

  @OneToMany(() => ChatMessage, (message) => message.chat_room)
  messages: ChatMessage[];
}
