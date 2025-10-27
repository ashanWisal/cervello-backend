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
export class ChatDocumentService {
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

    // Use existing uploadAndSaveDocuments method
    const metadata = [
      {
        type: docTypeEnum,
        name: file.originalname,
        description: `${documentType} uploaded via chat`,
      },
    ];

    // Create a User object for the existing method
    const user = { id: userId } as any;

    // Upload file and save document using existing method
    await this.documentService.uploadAndSaveDocuments(
      [file],
      JSON.stringify(metadata),
      user,
      shipmentId,
      DocumentableType.SHIPMENT,
    );

    // Get the document URL from the saved document
    const documents = await this.documentService.list(userId, {
      documentable_id: shipmentId,
      documentable_type: DocumentableType.SHIPMENT,
    });

    // Find the most recent document with the same type and name
    const document = documents.find(
      (doc) => doc.type === docTypeEnum && doc.name === file.originalname,
    );

    const documentUrl = document?.path;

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

  async getChatDocumentsForShipment(shipmentId: number): Promise<any[]> {
    // Get chat documents for shipment using DocumentService
    const documents = await this.documentService.list(null, {
      documentable_id: shipmentId,
      documentable_type: DocumentableType.SHIPMENT,
    });

    return documents;
  }
}
