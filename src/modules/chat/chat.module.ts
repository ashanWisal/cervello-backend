import { Module, forwardRef } from '@nestjs/common';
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
import { Quotation } from './entities/quotation.entity';
import { QuotationService } from './services/quotation.service';
import { QuoteManagerModule } from '../quote-manager/quote-manager.module';
import { DocumentUploadController } from './controllers/document-upload.controller';
import { DocumentModule } from '../document/document.module';
import { DocumentUploadService } from './services/document-upload.service';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ChatMessage,
      ChatRoomParticipant,
      ChatRoom,
      Quotation,
    ]),
    UserModule,
    JwtModule,
    DocumentModule,
    forwardRef(() => ShipmentModule),
    forwardRef(() => QuoteManagerModule),
    NotificationModule,
  ],
  controllers: [ChatController, DocumentUploadController],
  providers: [
    ChatService,
    ChatGateway,
    QuotationService,
    DocumentUploadService,
  ],
  exports: [QuotationService], // Export for use in other modules
})
export class ChatModule {}
