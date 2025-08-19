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

  @Column({ nullable: false })
  created_by_user_id: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by_user_id' })
  created_by_user: User;

  @CreateDateColumn()
  created_at: Date;

  @OneToOne(() => Shipment, (shipment) => shipment.chat_room)
  @JoinColumn({ name: 'shipment_id' })
  shipment: Shipment;

  @Column({ nullable: false })
  shipment_id: number;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => ChatRoomParticipant, (participant) => participant.chat_room)
  participants: ChatRoomParticipant[];

  @OneToMany(() => ChatMessage, (message) => message.chat_room)
  messages: ChatMessage[];
}
