import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { S3Service } from '@modules/document/services/s3.service';
import { DocumentService } from '@modules/document/services/document.service';
import { ChatService } from '../chat.service';
import { ChatMessageTypeEnum } from '../enums/chat.message.enum';
import { ChatMessage } from '../entities/chat-message.entity';
import { DocumentableType } from '@modules/document/enums/documentable-type.enum';
import { ShipmentDocumentMetadataHelper } from '@app/shared/helpers/shipment-document-metadata.helper';

@Injectable()
export class DocumentUploadService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly chatService: ChatService,
    private readonly documentService: DocumentService,
  ) {}

  async uploadAndSendDocument(
    file: Express.Multer.File,
    documentType: string,
    roomId: number,
    userId: number,
  ): Promise<ChatMessage> {
    const isParticipant = await this.chatService.isRoomParticipant(
      roomId,
      userId,
    );
    if (!isParticipant) {
      throw new ForbiddenException(
        'You are not a participant of this chat room',
      );
    }

    // Get chat room to check if it's associated with a shipment
    const chatRoom = await this.chatService.getRoomWithShipment(roomId);
    if (!chatRoom || !chatRoom.shipment_id) {
      throw new NotFoundException('Shipment not found for this chat room');
    }

    const shipmentId = chatRoom.shipment_id;

    // Upload file to S3
    const documentUrl = await this.s3Service.uploadFile(file, 'chat-documents');

    // Use existing helper to map document type
    const docTypeEnum =
      ShipmentDocumentMetadataHelper.getDocumentTypeEnum(documentType);

    // Save to Document table
    await this.documentService.createDocumentEntity(
      docTypeEnum,
      docTypeEnum, // Use document type as name instead of original filename
      documentUrl,
      shipmentId,
      DocumentableType.SHIPMENT,
      userId,
      `${documentType} uploaded via chat`,
    );

    // Send chat message
    const messageData = {
      roomId,
      message: `Uploaded ${documentType} document: ${file.originalname}`,
      type: ChatMessageTypeEnum.DOCUMENT,
      document_url: documentUrl,
      userId,
    };

    return await this.chatService.sendMessage(messageData);
  }
}
