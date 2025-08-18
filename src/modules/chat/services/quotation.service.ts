import {
  Injectable,
  NotFoundException,
  forwardRef,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quotation } from '../entities/quotation.entity';
import { ChatRoom } from '../entities/chat-room.entity';
import { ShipmentService } from '@app/modules/shipment/services/shipment.service';
import { NegotiationStateEnum } from '@app/modules/shipment/enums/negotiation-state.enum';
import { QuotationStatus } from '../enums/quotation.status.enum';

export interface CreateQuotationDto {
  shipment_id?: number;
  chat_room_id: number;
  created_by_user_id: number;
  amount: number;
  notes?: string;
  expires_at?: Date;
}

export interface UpdateQuotationDto {
  amount?: number;
  status?: QuotationStatus;
  notes?: string;
  expires_at?: Date;
  accepted_by_user_id?: number;
  accepted_at?: Date;
}

@Injectable()
export class QuotationService {
  constructor(
    @InjectRepository(Quotation)
    private readonly quotationRepository: Repository<Quotation>,

    @InjectRepository(ChatRoom)
    private readonly chatRoomRepository: Repository<ChatRoom>,

    @Inject(forwardRef(() => ShipmentService))
    private readonly shipmentService: ShipmentService,
  ) {}

  /**
   * Maps QuotationStatus to NegotiationStateEnum for shipment service integration
   */
  private mapQuotationStatusToNegotiationState(
    status: QuotationStatus,
  ): NegotiationStateEnum | null {
    switch (status) {
      case QuotationStatus.ACCEPTED:
        return NegotiationStateEnum.ACCEPTED;
      case QuotationStatus.REJECTED:
        return NegotiationStateEnum.REJECTED;
      case QuotationStatus.PENDING:
        return NegotiationStateEnum.PENDING;
      default:
        // EXPIRED and SUPERSEDED don't have direct mappings in shipment service
        return null;
    }
  }

  async createQuotation(dto: CreateQuotationDto): Promise<Quotation> {
    // Get the latest version for this chat room
    const latestQuotation = await this.quotationRepository
      .createQueryBuilder('q')
      .where('q.chat_room_id = :roomId', { roomId: dto.chat_room_id })
      .orderBy('q.version', 'DESC')
      .getOne();

    const nextVersion = latestQuotation ? latestQuotation.version + 1 : 1;

    // Mark previous quotations as superseded if they were pending
    if (latestQuotation && latestQuotation.status === QuotationStatus.PENDING) {
      await this.quotationRepository.update(
        { chat_room_id: dto.chat_room_id, status: QuotationStatus.PENDING },
        { status: QuotationStatus.SUPERSEDED },
      );
    }

    const quotation = this.quotationRepository.create({
      ...dto,
      version: nextVersion,
      status: QuotationStatus.PENDING,
      expires_at: dto.expires_at || new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours default
    });

    return await this.quotationRepository.save(quotation);
  }

  async updateQuotation(
    id: number,
    dto: UpdateQuotationDto,
  ): Promise<Quotation> {
    const quotation = await this.quotationRepository.findOne({
      where: { id },
      relations: ['chat_room', 'created_by_user', 'accepted_by_user'],
    });

    if (!quotation) {
      throw new NotFoundException('Quotation not found');
    }

    // Update the quotation
    Object.assign(quotation, dto);

    if (dto.status === QuotationStatus.ACCEPTED) {
      quotation.is_accepted = true;
      quotation.accepted_at = dto.accepted_at || new Date();
    }

    const updatedQuotation = await this.quotationRepository.save(quotation);

    // Return the quotation with all relations for frontend consumption
    return await this.quotationRepository.findOne({
      where: { id: updatedQuotation.id },
      relations: ['chat_room', 'created_by_user', 'accepted_by_user'],
    });
  }

  async getQuotationsByRoom(chatRoomId: number): Promise<Quotation[]> {
    return await this.quotationRepository.find({
      where: { chat_room_id: chatRoomId },
      relations: ['created_by_user', 'accepted_by_user', 'chat_messages'],
      order: { version: 'DESC' },
    });
  }

  async getQuotationsByShipment(shipmentId: number): Promise<Quotation[]> {
    return await this.quotationRepository.find({
      where: { shipment_id: shipmentId },
      relations: [
        'chat_room',
        'created_by_user',
        'accepted_by_user',
        'chat_messages',
      ],
      order: { created_at: 'DESC' },
    });
  }

  async getLatestQuotationForRoom(
    chatRoomId: number,
  ): Promise<Quotation | null> {
    return await this.quotationRepository
      .createQueryBuilder('q')
      .leftJoinAndSelect('q.created_by_user', 'creator')
      .leftJoinAndSelect('q.accepted_by_user', 'acceptor')
      .where('q.chat_room_id = :roomId', { roomId: chatRoomId })
      .andWhere('q.status != :superseded', {
        superseded: QuotationStatus.SUPERSEDED,
      })
      .orderBy('q.version', 'DESC')
      .getOne();
  }

  async acceptQuotation(
    id: number,
    acceptedByUserId: number,
  ): Promise<Quotation> {
    console.log('=== ACCEPT QUOTATION DEBUG ===');
    console.log('Quotation ID:', id);
    console.log('Accepted by user ID:', acceptedByUserId);

    // First get the quotation with its relations
    const quotation = await this.quotationRepository.findOne({
      where: { id },
      relations: ['chat_room'],
    });

    if (!quotation) {
      throw new NotFoundException('Quotation not found');
    }

    console.log('Original quotation:', JSON.stringify(quotation, null, 2));

    // Update the quotation status first
    const updatedQuotation = await this.updateQuotation(id, {
      status: QuotationStatus.ACCEPTED,
      accepted_by_user_id: acceptedByUserId,
      accepted_at: new Date(),
    });

    console.log(
      'Updated quotation after status change:',
      JSON.stringify(updatedQuotation, null, 2),
    );

    // Update the shipment using the dedicated acceptOrReject method
    if (quotation.shipment_id) {
      const negotiationState = this.mapQuotationStatusToNegotiationState(
        QuotationStatus.ACCEPTED,
      );
      console.log('Mapped negotiation state:', negotiationState);

      if (negotiationState) {
        console.log(
          'Calling acceptOrReject with shipment_id:',
          quotation.shipment_id,
        );
        const shipmentResult = await this.shipmentService.acceptOrReject(
          quotation.shipment_id,
          {
            negotiation_state: negotiationState,
          },
        );
        console.log(
          'AcceptOrReject result:',
          JSON.stringify(shipmentResult, null, 2),
        );
      }
    }

    console.log('=== ACCEPT QUOTATION DEBUG END ===');
    return updatedQuotation;
  }

  async rejectQuotation(
    id: number,
    rejectedByUserId: number,
  ): Promise<Quotation> {
    console.log('=== REJECT QUOTATION DEBUG ===');
    console.log('Quotation ID:', id);
    console.log('Rejected by user ID:', rejectedByUserId);

    // First get the quotation with its relations
    const quotation = await this.quotationRepository.findOne({
      where: { id },
      relations: ['chat_room'],
    });

    if (!quotation) {
      throw new NotFoundException('Quotation not found');
    }

    console.log('Original quotation:', JSON.stringify(quotation, null, 2));

    // Update the quotation status
    const updatedQuotation = await this.updateQuotation(id, {
      status: QuotationStatus.REJECTED,
      accepted_by_user_id: rejectedByUserId,
      accepted_at: new Date(),
    });

    console.log(
      'Updated quotation after status change:',
      JSON.stringify(updatedQuotation, null, 2),
    );

    // Update the shipment using the dedicated acceptOrReject method
    if (quotation.shipment_id) {
      const negotiationState = this.mapQuotationStatusToNegotiationState(
        QuotationStatus.REJECTED,
      );
      console.log('Mapped negotiation state:', negotiationState);

      if (negotiationState) {
        console.log(
          'Calling acceptOrReject with shipment_id:',
          quotation.shipment_id,
        );
        const shipmentResult = await this.shipmentService.acceptOrReject(
          quotation.shipment_id,
          {
            negotiation_state: negotiationState,
          },
        );
        console.log(
          'AcceptOrReject result:',
          JSON.stringify(shipmentResult, null, 2),
        );
      }
    }

    console.log('=== REJECT QUOTATION DEBUG END ===');
    return updatedQuotation;
  }

  async expireOldQuotations(): Promise<void> {
    await this.quotationRepository
      .createQueryBuilder()
      .update(Quotation)
      .set({
        status: QuotationStatus.EXPIRED,
        is_expired: true,
      })
      .where('expires_at < :now', { now: new Date() })
      .andWhere('status = :pending', { pending: QuotationStatus.PENDING })
      .execute();
  }
}
