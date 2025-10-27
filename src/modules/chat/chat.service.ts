import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  forwardRef,
  Inject,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { UserService } from '../user/user.service';
import { FindChatRoomsDto } from './dtos/find-room.dto';
import { ChatMessage } from './entities/chat-message.entity';
import { ChatRoomParticipant } from './entities/chat-room-participants.entity';
import { ChatRoom } from './entities/chat-room.entity';
import { ChatMessageTypeEnum } from './enums/chat.message.enum';
import { Quotation } from './entities/quotation.entity';
import { QuoteManagerService } from '../quote-manager/quote-manager.service';
import { QuotationStatus } from './enums/quotation.status.enum';
import { NegotiationStateEnum } from '../shipment/enums/negotiation-state.enum';
import { NotificationService } from '../notification/notification.service';
import {
  NotificationType,
  NotificationPriority,
} from '../notification/entities/notification.entity';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    @InjectRepository(ChatRoom) private chatRoomRepo: Repository<ChatRoom>,
    @InjectRepository(ChatRoomParticipant)
    private participantRepo: Repository<ChatRoomParticipant>,
    @InjectRepository(ChatMessage) private messageRepo: Repository<ChatMessage>,
    @InjectRepository(Quotation) private quotationRepo: Repository<Quotation>,
    private userService: UserService,
    @Inject(forwardRef(() => QuoteManagerService))
    private readonly quoteManagerService: QuoteManagerService,
    private readonly notificationService: NotificationService,
  ) {}

  // Get chat room by ID
  async getRoomWithShipment(roomId: number) {
    return await this.chatRoomRepo
      .createQueryBuilder('room')
      .select(['room', 'room.shipment_id'])
      .where('room.id = :roomId', { roomId })
      .getOne();
  }

  // chat.service.ts
  async findOrCreateDirectRoom(
    user1Id: number,
    user2Id: number,
    shipmentId: number,
  ): Promise<ChatRoom> {
    const existingRoom = await this.chatRoomRepo
      .createQueryBuilder('room')
      .innerJoin('room.participants', 'p1', 'p1.user_id = :user1Id', {
        user1Id,
      })
      .innerJoin('room.participants', 'p2', 'p2.user_id = :user2Id', {
        user2Id,
      })
      .where('room.is_private = true')
      .andWhere('room.shipment_id = :shipmentId', { shipmentId })
      .getOne();

    if (existingRoom) {
      return existingRoom;
    }
    // Create new room
    return this.createRoom(user1Id, [user1Id, user2Id], true, shipmentId);
  }

  private async createRoom(
    creatorId: number,
    participantIds: number[],
    isPrivate: boolean,
    shipmentId: number,
  ): Promise<ChatRoom> {
    const creator = await this.userService.findOne(creatorId);
    if (!creator) {
      throw new NotFoundException('Creator user not found');
    }
    const room = this.chatRoomRepo.create({
      is_private: isPrivate,
      created_by_user: creator,
      shipment_id: shipmentId,
    });

    const savedRoom = await this.chatRoomRepo.save(room);

    // Add participants
    // const participants = participantIds.map(id =>
    //     this.participantRepo.create({
    //         chat_room: savedRoom,
    //         user_id: id,
    //         // role: id === creatorId ?
    //         //     UserRoleEnum.QUOTE_MANAGER :
    //         //     UserRoleEnum.CUSTOMER
    //     })
    // );
    // await this.participantRepo.save(participants);

    for (const id of participantIds) {
      const userDetails = await this.userService.findOne(id);
      const exists = await this.participantRepo.findOne({
        where: { chat_room: savedRoom, user_id: id },
      });
      if (!exists) {
        await this.participantRepo.save(
          this.participantRepo.create({
            chat_room: savedRoom,
            user: userDetails,
            role: userDetails.role.name as UserRoleEnum,
          }),
        );
      }
    }

    return await this.chatRoomRepo.findOne({
      where: { id: savedRoom.id },
      relations: ['participants', 'participants.user', 'shipment'],
    });
  }

  async findRoomByShipment(dto: FindChatRoomsDto) {
    const { shipmentId } = dto;

    // Validate shipmentId
    if (!shipmentId || isNaN(Number(shipmentId))) {
      return null;
    }

    try {
      const room = await this.chatRoomRepo.findOne({
        where: { shipment_id: Number(shipmentId) },
        relations: ['participants', 'participants.user', 'created_by_user'],
      });

      if (!room) {
        return null;
      }

      return room;
    } catch (error) {
      throw error;
    }
  }

  // private async createRoomForShipment(shipmentId: number, createdByUserId: number) {
  //     // First verify shipment exists
  //     const shipment = await this.shipmentService.findOne(shipmentId);

  //     if (!shipment) {
  //         throw new NotFoundException('Shipment not found');
  //     }

  //     const room = this.chatRoomRepo.create({
  //         shipment_id: shipmentId,
  //         is_private: true,
  //         created_by_user: { id: createdByUserId }
  //     });

  //     const savedRoom = await this.chatRoomRepo.save(room);

  //     // Add creator as participant
  //     await this.addParticipantToRoom(savedRoom.id, createdByUserId);

  //     return savedRoom;
  // }

  async sendMessage(dto: {
    roomId: number;
    userId: number;
    type?: ChatMessageTypeEnum;
    message: string;
    quotation_amount?: number;
    document_url?: string;
  }): Promise<any> {
    console.log('💾 Processing message in chat service:', dto);
    try {
      // If this is a quotation message, validate first
      if (dto.type === ChatMessageTypeEnum.QUOTATION) {
        const validation = await this.canSendQuotation(dto.roomId, dto.userId);
        if (!validation.canSend) {
          throw new Error(
            validation.reason || 'Cannot send quotation at this time',
          );
        }
        if (!dto.quotation_amount) {
          throw new Error(
            'Quotation amount is required for quotation messages',
          );
        }
      }

      // Verify room and user access
      const chatRoom = await this.chatRoomRepo.findOne({
        where: { id: dto.roomId },
        relations: ['participants'],
      });

      if (!chatRoom) throw new Error('Room not found');

      const isParticipant = chatRoom.participants.some(
        (p) => p.user_id === dto.userId,
      );
      if (!isParticipant) throw new Error('User not in room');

      const user = await this.userService.findOne(dto.userId);
      if (!user) throw new Error('User not found');

      let quotation: Quotation | null = null;

      // Handle quotation creation/update if it's a quotation message
      if (dto.type === ChatMessageTypeEnum.QUOTATION) {
        if (!dto.quotation_amount) {
          throw new Error(
            'Quotation amount is required for quotation messages',
          );
        }

        // ✅ NEW: Update shipment quote amount using QuoteManagerService.createQuotation
        // This ensures shipment quote_amount is always up-to-date with latest quotation
        try {
          await this.quoteManagerService.createQuotation(
            chatRoom.shipment_id,
            Number(dto.quotation_amount),
            user,
          );
        } catch (error: any) {
          throw new Error(
            'Failed to update shipment quote amount: ' + error.message,
          );
        }

        // Create new quotation (this will auto-supersede previous pending ones)
        quotation = await this.quotationRepo.save({
          shipment_id: chatRoom.shipment_id,
          chat_room_id: chatRoom.id,
          created_by_user_id: dto.userId,
          amount: dto.quotation_amount,
          status: 'PENDING' as any, // Cast to avoid enum issue
          version: 1, // Will be auto-incremented in service if needed
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        });
      }

      // Create the chat message
      const messageData: Partial<ChatMessage> = {
        chat_room_id: dto.roomId,
        sender_id: dto.userId,
        type: dto.type || ChatMessageTypeEnum.TEXT,
        message: dto.message,
        document_url: dto.document_url,
        quotation_id: quotation?.id,
      };

      const message = this.messageRepo.create(messageData);
      const savedMessage = await this.messageRepo.save(message);

      // Send notification to other participants about new message
      try {
        const otherParticipants = chatRoom.participants.filter(
          (p) => p.user_id !== dto.userId,
        );
        for (const participant of otherParticipants) {
          const notificationType =
            user.role?.name === UserRoleEnum.CUSTOMER
              ? NotificationType.CHAT_MESSAGE_FROM_CUSTOMER
              : NotificationType.CHAT_MESSAGE_FROM_QUOTE_MANAGER;

          await this.notificationService.createNotification({
            type: notificationType,
            message:
              dto.type === ChatMessageTypeEnum.QUOTATION
                ? `New quotation: $${dto.quotation_amount}`
                : `New message: ${dto.message.substring(0, 50)}${dto.message.length > 50 ? '...' : ''}`,
            recipient_id: participant.user_id,
            sender_id: dto.userId,
            priority:
              dto.type === ChatMessageTypeEnum.QUOTATION
                ? NotificationPriority.HIGH
                : NotificationPriority.MEDIUM,
            metadata: {
              roomId: dto.roomId,
              messageType: dto.type,
              quotationAmount: dto.quotation_amount,
            },
            action_url: `/chat/room/${dto.roomId}`,
          });
        }
      } catch (error) {
        this.logger.warn(
          `Failed to send chat message notification: ${error.message}`,
        );
      }

      // No need to update quotation back-reference as it's now OneToMany

      // Return the complete message with relations
      const messageWithRelations = await this.messageRepo.findOne({
        where: { id: savedMessage.id },
        relations: ['sender', 'quotation', 'chat_room'],
      });

      // If this is a quotation message, ensure we return the complete quotation object
      if (quotation && messageWithRelations) {
        // Fetch the complete quotation with all fields
        const completeQuotation = await this.quotationRepo.findOne({
          where: { id: quotation.id },
          relations: ['shipment', 'created_by_user'],
        });

        // Attach the complete quotation to the message
        messageWithRelations.quotation = completeQuotation;
      }

      console.log('✅ Message saved successfully:', messageWithRelations);
      return messageWithRelations;
    } catch (error) {
      console.error('❌ Error saving message:', error);
      throw error;
    }
  }

  async isRoomParticipant(roomId: number, userId: number): Promise<boolean> {
    const participant = await this.participantRepo.findOne({
      where: {
        chat_room_id: roomId,
        user_id: userId,
      },
    });
    return !!participant;
  }

  async markMessageRead(messageId: number, userId: number): Promise<void> {
    const message = await this.messageRepo.findOne({
      where: { id: messageId },
      relations: ['chat_room', 'chat_room.participants'],
    });

    if (!message) throw new NotFoundException('Message not found');

    // Verify user is room participant
    const isParticipant = message.chat_room.participants.some(
      (p) => p.user.id === userId,
    );
    if (!isParticipant) throw new ForbiddenException();

    await this.messageRepo.update(messageId, { is_read: true });
  }

  async joinRoom(roomId: number, user: User, role: UserRoleEnum) {
    const room = await this.chatRoomRepo.findOne({ where: { id: roomId } });
    if (!room) throw new NotFoundException('Chat room not found');

    const existing = await this.participantRepo.findOne({
      where: { chat_room_id: roomId, user_id: user.id },
    });
    if (!existing) {
      const participant = this.participantRepo.create({
        chat_room_id: roomId,
        user_id: user.id,
        role,
      });
      return this.participantRepo.save(participant);
    }
    return existing;
  }

  async getMessages(roomId: number) {
    return this.messageRepo.find({
      where: { chat_room_id: roomId },
      relations: [
        'sender',
        'quotation',
        'quotation.created_by_user',
        'quotation.shipment',
      ],
      order: { sent_at: 'ASC' },
    });
  }

  async getMessagesPaginated(roomId: number, page = 1, limit = 50) {
    limit = Math.max(1, Math.min(limit, 100));
    page = Math.max(1, page);

    const [messages, total] = await this.messageRepo.findAndCount({
      where: { chat_room_id: roomId },
      relations: [
        'sender',
        'quotation',
        'quotation.created_by_user',
        'quotation.shipment',
      ],
      order: { sent_at: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    // If requested page is out of range, return empty array
    const maxPage = Math.ceil(total / limit);
    if (page > maxPage && total > 0) {
      return { messages: [], total, page, maxPage };
    }

    return { messages, total, page, maxPage };
  }

  async getRoomParticipants(roomId: number) {
    const participants = await this.participantRepo.find({
      where: { chat_room_id: roomId },
      relations: ['user'],
    });
    return participants.map((p) => ({
      id: p.user.id,
      full_name: p.user.full_name,
      role: p.role,
    }));
  }

  // chat.service.ts
  async getUserRooms(userId: number): Promise<ChatRoom[]> {
    return this.chatRoomRepo
      .createQueryBuilder('room')
      .innerJoin('room.participants', 'participant')
      .where('participant.user_id = :userId', { userId })
      .leftJoinAndSelect('room.participants', 'allParticipants')
      .leftJoinAndSelect('allParticipants.user', 'user')
      .leftJoinAndSelect('room.shipment', 'shipment')
      .getMany();
  }

  async addParticipantToRoom(
    roomId: number,
    userId: number,
  ): Promise<ChatRoomParticipant> {
    const existingParticipant = await this.participantRepo.findOne({
      where: {
        chat_room_id: roomId,
        user_id: userId,
      },
    });

    if (existingParticipant) {
      return existingParticipant;
    }

    // Verify room
    const room = await this.chatRoomRepo.findOne({
      where: { id: roomId },
    });

    if (!room) {
      throw new NotFoundException('Chat room not found');
    }
    const user = await this.userService.findOne(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }
    const participant = this.participantRepo.create({
      chat_room_id: roomId,
      user_id: userId,
      joined_at: new Date(),
    });
    return await this.participantRepo.save(participant);
  }

  async canSendQuotation(
    roomId: number,
    userId: number,
  ): Promise<{
    canSend: boolean;
    reason?: string;
    latestQuotation?: Quotation;
  }> {
    try {
      // Verify user has access to this room
      const hasAccess = await this.isRoomParticipant(roomId, userId);
      if (!hasAccess) {
        return {
          canSend: false,
          reason: 'Access denied to this chat room',
        };
      }

      // Get the chat room with shipment info
      const chatRoom = await this.chatRoomRepo.findOne({
        where: { id: roomId },
        relations: ['shipment'],
      });

      if (!chatRoom) {
        return {
          canSend: false,
          reason: 'Chat room not found',
        };
      }

      // Check shipment negotiation state
      if (chatRoom.shipment) {
        // If shipment is already accepted or completed, no new quotations allowed
        if (
          chatRoom.shipment.negotiation_state === NegotiationStateEnum.ACCEPTED
        ) {
          return {
            canSend: false,
            reason: 'Shipment negotiation has already been completed',
          };
        }
      }

      // Get the latest quotation for this room
      const latestQuotation = await this.quotationRepo
        .createQueryBuilder('q')
        .leftJoinAndSelect('q.created_by_user', 'creator')
        .leftJoinAndSelect('q.accepted_by_user', 'acceptor')
        .where('q.chat_room_id = :roomId', { roomId })
        .orderBy('q.created_at', 'DESC')
        .getOne();

      if (!latestQuotation) {
        // No previous quotations - can send
        return { canSend: true };
      }

      // Check quotation status
      switch (latestQuotation.status) {
        case QuotationStatus.ACCEPTED:
          return {
            canSend: false,
            reason: 'Previous quotation has been accepted',
            latestQuotation,
          };

        case QuotationStatus.PENDING:
          // Check if quotation has expired
          if (
            latestQuotation.expires_at &&
            new Date() > latestQuotation.expires_at
          ) {
            // Expired - can send new quotation
            return { canSend: true, latestQuotation };
          }
          return {
            canSend: false,
            reason:
              'A quotation is still pending. Please wait for customer response or expiration.',
            latestQuotation,
          };

        case QuotationStatus.REJECTED:
        case QuotationStatus.EXPIRED:
        case QuotationStatus.SUPERSEDED:
          // Can send new quotation
          return { canSend: true, latestQuotation };

        default:
          return { canSend: true, latestQuotation };
      }
    } catch (error) {
      console.error('Error checking quotation send permission:', error);
      return {
        canSend: false,
        reason: 'Internal server error while validating quotation permission',
      };
    }
  }
}
