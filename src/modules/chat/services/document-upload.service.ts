import { ShipmentDocumentMetadataHelper } from '@app/shared/helpers/shipment-document-metadata.helper';
import { DocumentableType } from '@modules/document/enums/documentable-type.enum';
import { DocumentService } from '@modules/document/services/document.service';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ChatService } from '../chat.service';
import { ChatMessage } from '../entities/chat-message.entity';
import { ChatMessageTypeEnum } from '../enums/chat.message.enum';

@Injectable()
export class DocumentUploadService {
  constructor(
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

    // Use existing helper to map document type
    const docTypeEnum =
      ShipmentDocumentMetadataHelper.getDocumentTypeEnum(documentType);

    // Upload and save document using DocumentService
    const { url: documentUrl } =
      await this.documentService.uploadAndSaveChatDocument(
        file,
        docTypeEnum,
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
