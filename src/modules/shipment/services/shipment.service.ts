import { CustomerService } from '@app/modules/customer/customer.service';
import { QuoteAcceptReject } from '@app/modules/customer/dto/quote-accept-reject.dto';
import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import { TableAlias } from '@database/enums/table-alias.enum';
import { UserRoleEnum } from '@modules/user/enums/user-roles.enum';
import { NotificationService } from '@app/modules/notification/notification.service';
import {
  NotificationType,
  NotificationPriority,
} from '@app/modules/notification/entities/notification.entity';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository, SelectQueryBuilder } from 'typeorm';
import { CreateShipmentOrderDto } from '../dtos/create-shipment-order.dto';
import { CreateShipmentDto } from '../dtos/create-shipment.dto';
import { FindAllShipmentsDto } from '../dtos/find-all-shipments-dto';
import { UpdateShipmentDto } from '../dtos/update-shipment.dto';
import { Shipment } from '../entities/shipment.entity';
import { NegotiationStateEnum } from '../enums/negotiation-state.enum';
import { NegotiationEnum } from '../enums/negotiation-status.enum';
import { PackageService } from './package.service';
import { ShipmentOrderService } from './shipment-order.service';
import { GenerateInvoiceDto } from '@app/modules/quote-manager/dtos/generate-invoice.dto';
import { DocumentService } from '@app/modules/document/services/document.service';
import { ShipmentDocumentMetadataHelper } from '@app/shared/helpers/shipment-document-metadata.helper';
import { User } from '@app/modules/user/entities/user.entity';
import { SHIPMENT_TYPE_IDS } from '@app/shared/constants/shipment.constants';
import { DocumentableType } from '@app/modules/document/enums/documentable-type.enum';
import { ShipmentOrderFilterDto } from '../dtos/shipment-order-filter.dto';
import { ShipmentOrder } from '../entities/shipment-order.entity';
import { DriverService } from '@app/modules/driver/driver.service';
import { ShipmentEmailService } from './shipment-email.service';
import { DashboardQueryDto } from '@app/modules/admin/dto';
import { generateTrackingId } from '@app/shared/helpers/tracking-id.util';

@Injectable()
export class ShipmentService {
  private readonly logger = new Logger(ShipmentService.name);

  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
    private readonly packageService: PackageService,
    @Inject(forwardRef(() => ShipmentOrderService))
    private readonly shipmentOrderService: ShipmentOrderService,
    @Inject(forwardRef(() => CustomerService))
    private readonly customerService: CustomerService,
    private readonly documentService: DocumentService,
    private readonly driverService: DriverService,
    @Inject(forwardRef(() => ShipmentEmailService))
    private readonly shipmentEmailService: ShipmentEmailService,
    @Inject(forwardRef(() => NotificationService))
    private readonly notificationService: NotificationService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Shipment> {
    return this.shipmentRepository.createQueryBuilder(TableAlias.SHIPMENT);
  }
  async create(
    user: User,
    dto: CreateShipmentDto,
    files?: Express.Multer.File[],
    // documentFieldNames?: string[],
  ): Promise<Shipment> {
    const { packages, ...shipmentData } = dto;

    try {
      const entity = this.shipmentRepository.create(shipmentData);
      const shipment = await this.shipmentRepository.save(entity);

      if (Array.isArray(packages) && packages?.length > 0) {
        shipment.packages = await this.packageService.createBulk(
          shipment.id,
          packages,
        );
      }

      // Handle document uploads for door-to-door shipments
      if (
        shipment.shipment_type_id === SHIPMENT_TYPE_IDS.DOOR_TO_DOOR &&
        files?.length > 0 &&
        user
      ) {
        try {
          // Use helper to create document metadata
          const documentsMeta =
            ShipmentDocumentMetadataHelper.createShipmentDocumentMetadata(
              files,
              dto.documentFieldNames,
            );

          await this.documentService.uploadAndSaveDocuments(
            files,
            JSON.stringify(documentsMeta),
            user,
            shipment.id,
            DocumentableType.SHIPMENT,
          );

          // Fetch and include the uploaded documents in the response
          const documents = await this.documentService.list(user.id, {
            documentable_id: shipment.id,
            documentable_type: DocumentableType.SHIPMENT,
          });
          shipment['documents'] = documents;
        } catch (error) {
          this.logger.error(
            'Failed to upload shipment documents:',
            error.stack,
          );
          // Don't fail the entire shipment creation if document upload fails
        }
      }

      // Send in-app notification to quote managers about new quote request
      try {
        await this.notificationService.createRoleBasedNotification(
          [UserRoleEnum.QUOTE_MANAGER],
          {
            type: NotificationType.QUOTE_REQUEST_SUBMITTED,
            message: `A new quote request has been submitted for ${shipment.pickup_location} to ${shipment.drop_off_location}`,
            metadata: {
              shipmentId: shipment.id,
              customerId: shipment.customer_id,
              pickupLocation: shipment.pickup_location,
              dropoffLocation: shipment.drop_off_location,
              totalWeight: shipment.total_weight,
            },
          },
        );
      } catch (error) {
        console.error('❌ Failed to create notification:', error.message);
        console.error('❌ Error details:', error);
        this.logger.error(
          'Failed to create notification for new shipment:',
          error.stack,
        );
        // Don't fail shipment creation if notification fails
      }

      // Send email notification to quote managers in the region
      try {
        await this.shipmentEmailService.notifyQuoteManagersOnShipmentCreation(
          shipment.id,
        );
      } catch (error) {
        this.logger.error(
          'Failed to send email notification for new shipment:',
          error,
        );
        // Don't fail shipment creation if email fails
      }

      return shipment;
    } catch (error) {
      this.logger.error('Failed to create shipment', error.stack);
      throw new BadRequestException('Error creating shipment and packages');
    }
  }

  async findAll(dto: FindAllShipmentsDto): Promise<Shipment[]> {
    const {
      id,
      region_id,
      role,
      negotiating_status,
      shipment_type_id,
      negotiation_state,
    } = dto;

    const customer = await this.customerService.getCustomer(id);

    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.customer`, 'customer')
      .leftJoinAndSelect(`customer.user`, 'user')
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.packages`, 'packages')
      .leftJoinAndSelect(
        `${TableAlias.SHIPMENT}.shipment_order`,
        'shipment_order',
      )
      .where(`${TableAlias.SHIPMENT}.deleted_at IS NULL`);

    if (role === UserRoleEnum.CUSTOMER) {
      query.andWhere(`${TableAlias.SHIPMENT}.customer_id = :customer_id`, {
        customer_id: customer.id,
      });
    }

    if (
      role != UserRoleEnum.SUPER_ADMIN &&
      role !== UserRoleEnum.CUSTOMER &&
      !!region_id
    ) {
      query.andWhere(`pickup_country_id = :region_id`, { region_id });
    }

    if (role === UserRoleEnum.QUOTE_MANAGER) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('shipment_order.id IS NULL').orWhere(
            'shipment_order.dispatcher_id IS NULL',
          );
        }),
      );
    }

    if (!!negotiating_status) {
      query.andWhere(
        `${TableAlias.SHIPMENT}.negotiating_status = :negotiating_status`,
        {
          negotiating_status,
        },
      );
    }

    if (!!shipment_type_id) {
      query.andWhere(
        `${TableAlias.SHIPMENT}.shipment_type_id = :shipment_type_id`,
        {
          shipment_type_id,
        },
      );
    }

    if (Array.isArray(negotiation_state) && negotiation_state.length > 0) {
      query.andWhere(
        `${TableAlias.SHIPMENT}.negotiation_state IN (:...negotiation_state)`,
        { negotiation_state },
      );
    } else if (negotiation_state) {
      query.andWhere(
        `${TableAlias.SHIPMENT}.negotiation_state = :negotiation_state`,
        { negotiation_state },
      );
    }

    const shipments = await query.getMany();

    for (const shipment of shipments) {
      if (shipment.shipment_type_id === SHIPMENT_TYPE_IDS.DOOR_TO_DOOR) {
        try {
          const documents = await this.documentService.list(null, {
            documentable_id: shipment.id,
            documentable_type: DocumentableType.SHIPMENT,
          });
          shipment['documents'] = documents;
        } catch (error) {
          this.logger.error(
            `Failed to fetch documents for shipment ${shipment.id}:`,
            error.stack,
          );
          shipment['documents'] = [];
        }
      }
    }

    return shipments;
  }

  async findOne(id: number): Promise<Shipment> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.packages`, 'packages')
      .leftJoinAndSelect(
        `${TableAlias.SHIPMENT}.shipment_order`,
        'shipment_order',
      )
      .leftJoinAndSelect(`${TableAlias.SHIPMENT}.customer`, 'customer')
      .leftJoinAndSelect(`customer.user`, 'user')
      .where(`${TableAlias.SHIPMENT}.id = :id`, { id });

    const shipment = await query.getOne();

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    // Fetch associated documents for door-to-door shipments
    if (shipment.shipment_type_id === SHIPMENT_TYPE_IDS.DOOR_TO_DOOR) {
      try {
        const documents = await this.documentService.list(null, {
          documentable_id: shipment.id,
          documentable_type: DocumentableType.SHIPMENT,
        });
        shipment['documents'] = documents;
      } catch (error) {
        this.logger.error('Failed to fetch shipment documents:', error.stack);
        shipment['documents'] = [];
      }
    }

    return shipment;
  }

  async update(
    id: number,
    updateShipmentDto: UpdateShipmentDto,
  ): Promise<Shipment> {
    const shipment = await this.queryBuilder()
      .where(`${TableAlias.SHIPMENT}.id = :id`, { id })
      .getOne();

    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }

    const updated = Object.assign(shipment, updateShipmentDto);
    return this.shipmentRepository.save(updated);
  }

  async remove(id: number): Promise<void> {
    const shipment = await this.findOne(id);
    await this.shipmentRepository.remove(shipment);
  }

  async updateQuoteDetails(
    shipmentId: number,
    quote_amount: number,
    quotation_manager_id?: number,
  ): Promise<Shipment> {
    const shipment = await this.findOne(shipmentId);

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    shipment.quote_amount = quote_amount;
    shipment.negotiating_status = NegotiationEnum.UNDER_REVIEW;
    shipment.negotiation_state = NegotiationStateEnum.PENDING;
    shipment.quotation_manager_id = quotation_manager_id;

    const updatedShipment = await this.shipmentRepository.save(shipment);

    // Send notification to customer that quote is ready
    if (shipment.customer_id) {
      try {
        // Get the customer's user ID
        const customer = await this.customerService.findOne(
          shipment.customer_id,
        );
        if (customer?.user?.id) {
          await this.notificationService.createNotification({
            recipient_id: customer.user.id,
            type: NotificationType.QUOTE_STATUS_UPDATED,
            message: `Your quote for shipment #${shipment.id} has been prepared. Amount: $${quote_amount}`,
            metadata: {
              shipmentId: shipment.id,
              quoteAmount: quote_amount,
              quotationManagerId: quotation_manager_id,
            },
          });
        }
      } catch (error) {
        console.error('Failed to send quote notification:', error);
      }
    }

    return updatedShipment;
  }

  async acceptOrReject(id: number, dto: QuoteAcceptReject) {
    const shipment = await this.findById(id);

    if (!shipment) {
      throw new NotFoundException('Shipment not found');
    }

    if (dto.negotiation_state == NegotiationStateEnum.ACCEPTED) {
      shipment.negotiation_state = NegotiationStateEnum.ACCEPTED;
      shipment.negotiating_status = NegotiationEnum.IN_TRANSIT;

      // Check if shipment order already exists to avoid duplicate creation
      const existingOrders =
        await this.shipmentOrderService.findOrderForPartners({
          shipment_id: shipment.id,
        });

      // Only create shipment order if one doesn't already exist
      if (!existingOrders || existingOrders.length === 0) {
        const shipmentOrderDto: CreateShipmentOrderDto = {
          shipment_id: shipment.id,
          delivery_status: DeliveryStatusEnum.PENDING,
          order_status: DeliveryStatusEnum.PENDING,
          tracking_id: generateTrackingId(shipment.id),
        };

        await this.shipmentOrderService.createShipmentOrder(shipmentOrderDto);
      }

      // 🆕 Notify quote manager about quote acceptance
      await this.notifyQuoteManagerOnQuoteResponse(shipment, 'ACCEPTED');
    } else {
      shipment.negotiation_state = NegotiationStateEnum.REJECTED;
      shipment.negotiating_status = NegotiationEnum.NEGOTIATING;

      // 🆕 Notify quote manager about quote rejection
      await this.notifyQuoteManagerOnQuoteResponse(shipment, 'REJECTED');
    }

    return await this.shipmentRepository.save(shipment);
  }

  async findById(id: number) {
    return await this.queryBuilder()
      .where(`${TableAlias.SHIPMENT}.id = :id`, { id })
      .getOne();
  }

  async updateAccessorialCharges(
    id: number,
    dto: GenerateInvoiceDto,
  ): Promise<Shipment> {
    const shipmentOrder = await this.shipmentOrderService.findOne(id);
    if (!shipmentOrder) {
      throw new Error(`ShipmentOrder with ID ${id} not found`);
    }

    const shipment = await this.findById(shipmentOrder.shipment_id);

    try {
      const totalAmount = Number(
        (+shipment.quote_amount + +dto.accessorial_charges).toFixed(2),
      );

      shipment.accessorial_charges = dto.accessorial_charges;
      shipment.total_amount = totalAmount;

      return await this.shipmentRepository.save(shipment);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update shipment extra charges',
        error.message,
      );
    }
  }

  async getDashboardSummary(@GetUser() user: any) {
    const { region_id, role } = user;

    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const endOfToday = new Date(today.setHours(23, 59, 59, 999));

    const baseQuery = this.queryBuilder()
      .leftJoin(`${TableAlias.SHIPMENT}.customer`, 'customer')
      .leftJoin(`customer.user`, 'user')
      .where(`${TableAlias.SHIPMENT}.deleted_at IS NULL`);

    if (role !== UserRoleEnum.SUPER_ADMIN && region_id) {
      baseQuery.andWhere('pickup_country_id = :region_id', { region_id });
    }
    const states = {
      total: baseQuery.clone(),
      pending: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :pending`, {
          pending: NegotiationStateEnum.PENDING,
        }),
      accepted: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :accepted`, {
          accepted: NegotiationStateEnum.ACCEPTED,
        }),
      rejected: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :rejected`, {
          rejected: NegotiationStateEnum.REJECTED,
        }),
      todayPending: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :pending`, {
          pending: NegotiationStateEnum.PENDING,
        })
        .andWhere(`${TableAlias.SHIPMENT}.updated_at BETWEEN :start AND :end`, {
          start: startOfToday,
          end: endOfToday,
        }),
      todayAccepted: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :accepted`, {
          accepted: NegotiationStateEnum.ACCEPTED,
        })
        .andWhere(`${TableAlias.SHIPMENT}.updated_at BETWEEN :start AND :end`, {
          start: startOfToday,
          end: endOfToday,
        }),
      todayRejected: baseQuery
        .clone()
        .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :rejected`, {
          rejected: NegotiationStateEnum.REJECTED,
        })
        .andWhere(`${TableAlias.SHIPMENT}.updated_at BETWEEN :start AND :end`, {
          start: startOfToday,
          end: endOfToday,
        }),
    };

    const [
      total,
      pending,
      accepted,
      rejected,
      todayPending,
      todayAccepted,
      todayRejected,
    ] = await Promise.all([
      states.total.getCount(),
      states.pending.getCount(),
      states.accepted.getCount(),
      states.rejected.getCount(),
      states.todayPending.getCount(),
      states.todayAccepted.getCount(),
      states.todayRejected.getCount(),
    ]);

    return {
      total: total || 0,
      pending: pending || 0,
      accepted: accepted || 0,
      rejected: rejected || 0,
      today: {
        pending: todayPending || 0,
        accepted: todayAccepted || 0,
        rejected: todayRejected || 0,
      },
    };
  }

  async getAllShipmentsForDriverOnly(
    user: User,
    query: ShipmentOrderFilterDto,
  ): Promise<ShipmentOrder[]> {
    const { shipment_type_id } = query;
    const driver = await this.driverService.getDriverByUserId(user.id);

    return await this.shipmentOrderService.findAll({
      driver_id: driver.id,
      shipment_type_id,
    } as ShipmentOrderFilterDto);
  }

  async getStats(user: User): Promise<Shipment> {
    return await this.shipmentOrderService.getStats(user);
  }

  // Dashboard statistics methods for AdminService
  async getTotalQuotationsCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder().where(
      `${TableAlias.SHIPMENT}.deleted_at IS NULL`,
    );

    if (dto.region_id) {
      query = query.andWhere(
        '(pickup_country_id = :regionId OR drop_off_country_id = :regionId)',
        { regionId: dto.region_id },
      );
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.SHIPMENT}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }

  async getApprovedQuotationsCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder()
      .where(`${TableAlias.SHIPMENT}.deleted_at IS NULL`)
      .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :acceptedState`, {
        acceptedState: NegotiationStateEnum.ACCEPTED,
      });

    if (dto.region_id) {
      query = query.andWhere(
        '(pickup_country_id = :regionId OR drop_off_country_id = :regionId)',
        { regionId: dto.region_id },
      );
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.SHIPMENT}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }

  async getRejectedQuotationsCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder()
      .where(`${TableAlias.SHIPMENT}.deleted_at IS NULL`)
      .andWhere(`${TableAlias.SHIPMENT}.negotiation_state = :rejectedState`, {
        rejectedState: NegotiationStateEnum.REJECTED,
      });

    if (dto.region_id) {
      query = query.andWhere(
        '(pickup_country_id = :regionId OR drop_off_country_id = :regionId)',
        { regionId: dto.region_id },
      );
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.SHIPMENT}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }

  // async getTotalRevenue(dto: DashboardQueryDto): Promise<number> {
  //   let query = this.queryBuilder()
  //     .select(`SUM(${TableAlias.SHIPMENT}.quote_amount)`, 'total_revenue')
  //     .leftJoin(`${TableAlias.SHIPMENT}.shipment_order`, 'shipment_order')
  //     .where(`${TableAlias.SHIPMENT}.deleted_at IS NULL`)
  //     .andWhere('shipment_order.id IS NOT NULL');

  //   if (dto.region_id) {
  //     query = query.andWhere(
  //       '(pickup_country_id = :regionId OR drop_off_country_id = :regionId)',
  //       { regionId: dto.region_id },
  //     );
  //   }

  //   if (dto.start_date && dto.end_date) {
  //     query = query.andWhere(
  //       `${TableAlias.SHIPMENT}.created_at BETWEEN :startDate AND :endDate`,
  //       { startDate: dto.start_date, endDate: dto.end_date },
  //     );
  //   }

  //   const result = await query.getRawOne();
  //   return parseFloat(result?.total_revenue || '0');
  // }

  /**
   * Helper method to notify quote manager when customer accepts or rejects quote
   */
  private async notifyQuoteManagerOnQuoteResponse(
    shipment: Shipment,
    response: 'ACCEPTED' | 'REJECTED',
  ): Promise<void> {
    try {
      // Get quote manager user ID
      if (shipment.quotation_manager_id) {
        // Find the quote manager by ID to get user information
        const query = `
          SELECT qm.id, u.id as user_id, u.full_name, u.email
          FROM quote_managers qm 
          JOIN users u ON qm.user_id = u.id 
          WHERE qm.id = ? AND qm.deleted_at IS NULL
        `;

        const quoteManagerResult = await this.shipmentRepository.query(query, [
          shipment.quotation_manager_id,
        ]);

        if (quoteManagerResult && quoteManagerResult.length > 0) {
          const quoteManagerUserId = quoteManagerResult[0].user_id;

          const notificationType =
            response === 'ACCEPTED'
              ? NotificationType.QUOTE_APPROVED_BY_CUSTOMER
              : NotificationType.QUOTE_REJECTED_BY_CUSTOMER;

          const message =
            response === 'ACCEPTED'
              ? `Great news! Customer has accepted your quote for shipment #${shipment.reference_number || shipment.id} ($${shipment.quote_amount}). Please assign dispatcher.`
              : `Customer has rejected your quote for shipment #${shipment.reference_number || shipment.id} ($${shipment.quote_amount}). Consider renegotiation.`;

          await this.notificationService.createNotification({
            type: notificationType,
            message,
            recipient_id: quoteManagerUserId,
            priority:
              response === 'ACCEPTED'
                ? NotificationPriority.HIGH
                : NotificationPriority.MEDIUM,
            metadata: {
              shipmentId: shipment.id,
              quoteAmount: shipment.quote_amount,
              customerResponse: response,
              referenceNumber: shipment.reference_number,
              pickupLocation: shipment.pickup_location,
              dropoffLocation: shipment.drop_off_location,
            },
            action_url:
              response === 'ACCEPTED'
                ? `/quote-manager/quotations/${shipment.id}/assign-dispatcher`
                : `/quote-manager/quotations/${shipment.id}/chat`,
          });
        }
      }
    } catch (error) {
      this.logger.error(
        `Failed to notify quote manager about quote ${response.toLowerCase()}:`,
        error.message,
      );
      // Don't throw error to avoid breaking the main flow
    }
  }
}
