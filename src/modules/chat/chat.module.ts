import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatGateway } from './chat.gateway';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatRoom } from './entities/chat-room.entity';
import { ChatRoomParticipant } from './entities/chat-room-participants.entity';
import { ChatMessage } from './entities/chat-message.entity';
import { UserModule } from '../user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { ShipmentModule } from '../shipment/shipment.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatMessage, ChatRoomParticipant, ChatRoom]),
    UserModule,
    JwtModule,
    ShipmentModule,
  ],
  controllers: [ChatController],
  providers: [ChatService, ChatGateway],
})
export class ChatModule {}
