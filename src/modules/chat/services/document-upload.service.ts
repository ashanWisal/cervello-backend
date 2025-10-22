import { Injectable, ForbiddenException } from '@nestjs/common';
import { S3Service } from '@modules/document/services/s3.service';
import { ChatService } from '../chat.service';
import { ChatMessageTypeEnum } from '../enums/chat.message.enum';
import { ChatMessage } from '../entities/chat-message.entity';

@Injectable()
export class DocumentUploadService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly chatService: ChatService,
  ) {}

  async uploadAndSendDocument(
    file: Express.Multer.File,
    documentType: string,
    roomId: number,
    userId: number,
  ): Promise<ChatMessage> {
    // Verify user has access to the room
    const isParticipant = await this.chatService.isRoomParticipant(
      roomId,
      userId,
    );
    if (!isParticipant) {
      throw new ForbiddenException(
        'You are not a participant of this chat room',
      );
    }

    // Upload file to S3
    const documentUrl = await this.s3Service.uploadFile(file, 'chat-documents');

    // Get chat room to check if it's associated with a shipment
    const chatRoom = await this.chatService.getChatRoom(roomId);

    // If chat room is associated with a shipment, also create a DocumentEntity
    if (chatRoom && chatRoom.shipment_id) {
      try {
        // Use centralized helper to map documentType to DocumentTypeEnum
      } catch (error) {
        console.error('Failed to save document to shipment:', error);
        // Don't fail the entire operation if document entity creation fails
      }
    } else {
      console.log(
        ' Chat room not associated with a shipment or room not found',
      );
    }

    // Send document message to chat
    const messageData = {
      roomId,
      message: `Uploaded ${documentType} document: ${file.originalname}`,
      type: ChatMessageTypeEnum.DOCUMENT,
      document_url: documentUrl,
      userId,
    };

    const savedMessage = await this.chatService.sendMessage(messageData);

    return savedMessage;
  }
}
