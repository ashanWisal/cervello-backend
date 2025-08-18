import { User } from '@app/modules/user/entities/user.entity';
import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ChatRoom } from './chat-room.entity';

@Entity('chat_room_participants')
export class ChatRoomParticipant {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => ChatRoom, (chatRoom) => chatRoom.participants, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'chat_room_id' })
  chat_room: ChatRoom;

  @Column({ nullable: false })
  chat_room_id: number;

  @Column({ nullable: false })
  user_id: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'enum', enum: UserRoleEnum })
  role?: UserRoleEnum;

  @CreateDateColumn()
  joined_at: Date;
}
