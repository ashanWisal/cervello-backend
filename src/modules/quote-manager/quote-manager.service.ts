import { TableAlias } from '@database/enums/table-alias.enum';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { AssignDispatcherDto } from '../dispatcher/dtos/assign-dispatcher.dto';
import { ShipmentOrderFilterDto } from '../shipment/dtos/shipment-order-filter.dto';
import { ShipmentOrder } from '../shipment/entities/shipment-order.entity';
import { Shipment } from '../shipment/entities/shipment.entity';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { ShipmentService } from '../shipment/services/shipment.service';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { UserService } from '../user/user.service';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { GenerateInvoiceDto } from './dtos/generate-invoice.dto';
import { RegionFilterShipmentDto } from './dtos/region-shipments-filter.dto';
import { UpdateQuoteManagerDto } from './dtos/update-quote-manager.dto';
import { QuoteManager } from './entities/quote-manager.entity';
import { ShipmentInvoiceService } from '../shipment/services/shipment-invoice.service';
import { User } from '../user/entities/user.entity';
import { DashboardQueryDto } from '../admin/dto';
import { MailerUtil } from '@app/shared/helpers/mailer.util';
import { NotificationService } from '../notification/notification.service';
import {
  NotificationType,
  NotificationPriority,
} from '../notification/entities/notification.entity';

@Injectable()
export class QuoteManagerService {
  private readonly logger = new Logger(QuoteManagerService.name);

  constructor(
    @InjectRepository(QuoteManager)
    private readonly quoteManagerRepository: Repository<QuoteManager>,
    private readonly userService: UserService,
    private readonly authService: AuthService,
    @Inject(forwardRef(() => ShipmentService)) // ← Add this
    private readonly shipmentService: ShipmentService,
    @Inject(forwardRef(() => ShipmentOrderService)) // ← Add this
    private readonly shipmentOrderService: ShipmentOrderService,
    private readonly shipmentInvoiceService: ShipmentInvoiceService,
    private readonly mailerUtil: MailerUtil,
    private readonly notificationService: NotificationService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<QuoteManager> {
    return this.quoteManagerRepository.createQueryBuilder(
      TableAlias.QUOTE_MANAGER,
    );
  }

  async create(dto: CreateQuoteManagerDto): Promise<QuoteManager> {
    if (!dto.user) {
      throw new BadRequestException(
        'User data is required to create QuoteManager',
      );
    }

    // Use userService.register directly to ensure proper password hashing
    // and skip email verification for employees
    const createdUser = await this.userService.register({
      ...dto.user,
      is_verified: true, // Skip email verification for employees
      is_active: true, // Employees should be immediately active
    });

    try {
      const quoteManager = this.quoteManagerRepository.create({
        ...dto,
        user: createdUser,
      });

      const savedQuoteManager =
        await this.quoteManagerRepository.save(quoteManager);

      // Send welcome email with login credentials and password reset instructions
      try {
        await this.mailerUtil.sendEmployeeWelcomeEmail(
          createdUser.email,
          createdUser.full_name,
          'Quote Manager',
          dto.user.password,
        );
        this.logger.log(
          `Welcome email sent to quote manager: ${createdUser.email}`,
        );
      } catch (emailError) {
        this.logger.warn(
          `Failed to send welcome email to quote manager ${createdUser.email}:`,
          emailError,
        );
        // Continue with success response even if email fails
      }

      return savedQuoteManager;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Quote Manager',
        error.message,
      );
    }
  }

  async createQuotation(
    shipmentId: number,
    quote_amount: number,
    loggedInUser?: User,
  ): Promise<Shipment> {
    const userId = loggedInUser?.id;

    const quoteManager = await this.quoteManagerRepository.findOne({
      where: { user: { id: Number(userId) } },
      relations: ['user'],
    });

    if (!quoteManager) {
      throw new NotFoundException(
        `Quote manager not found for user id ${userId}`,
      );
    }

    const updatedShipment = await this.shipmentService.updateQuoteDetails(
      shipmentId,
      quote_amount,
      quoteManager?.id,
    );

    // Send notification to customer about quote
    try {
      if (updatedShipment.customer_id) {
        await this.notificationService.createNotification({
          type: NotificationType.QUOTE_STATUS_UPDATED,
          message: `Quote updated for shipment #${updatedShipment.reference_number}: $${quote_amount}`,
          recipient_id: updatedShipment.customer_id,
          priority: NotificationPriority.HIGH,
          metadata: { shipmentId, quote_amount },
          action_url: `/customer/shipments/${shipmentId}`,
        });
      }
    } catch (error) {
      this.logger.warn(`Failed to send quote notification: ${error.message}`);
    }

    return updatedShipment;
  }

  /**
   * Get all quote managers (simple method for email notifications)
   */
  async getAllQuoteManagers(): Promise<QuoteManager[]> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.QUOTE_MANAGER}.user`, 'user')
      .where(`${TableAlias.QUOTE_MANAGER}.deleted_at IS NULL`);

    return await query.getMany();
  }

  async findAll(dto: RegionFilterShipmentDto) {
    const { region_id, role, shipment_type_id } = dto;

    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.QUOTE_MANAGER}.user`, 'user')
      .leftJoinAndSelect(
        'shipments',
        'shipment',
        'shipment.pickup_country_id = user.region_id AND shipment.deleted_at IS NULL',
      )
      .leftJoinAndSelect('shipment.customer', 'customer')
      .where(`${TableAlias.QUOTE_MANAGER}.deleted_at IS NULL`);

    if (role !== UserRoleEnum.SUPER_ADMIN && region_id) {
      query.andWhere('user.region_id = :region_id', { region_id });
    }

    if (shipment_type_id) {
      query.andWhere('shipment.shipment_type_id = :shipment_type_id', {
        shipment_type_id,
      });
    }

    return await query.getMany();
  }

  async generateInvoice(id: number, dto: GenerateInvoiceDto) {
    return await this.shipmentInvoiceService.generateInvoice(id, dto);
  }

  async findOne(id: number) {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.QUOTE_MANAGER}.user`, 'user')
      .where(`${TableAlias.QUOTE_MANAGER}.id = :id`, { id });

    return await query.getOne();
  }

  async update(id: number, dto: UpdateQuoteManagerDto): Promise<QuoteManager> {
    let updatedQuoteManagerUser;
    const quoteManager = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.QUOTE_MANAGER}.user`, 'user')
      .where(`${TableAlias.QUOTE_MANAGER}.id = :id`, { id })
      .getOne();

    if (!quoteManager) {
      throw new NotFoundException(`Quote manager with ID ${id} not found`);
    }

    if (dto.user) {
      updatedQuoteManagerUser = await this.userService.update(
        quoteManager.user.id,
        dto.user,
      );
    }

    try {
      const updatedQuoteManager = Object.assign(quoteManager, {
        ...dto,
        user: updatedQuoteManagerUser,
      });

      return await this.quoteManagerRepository.save(updatedQuoteManager);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update Quote Manager',
        error.message,
      );
    }
  }

  async assignDispatcher(
    id: number,
    dto: AssignDispatcherDto,
  ): Promise<ShipmentOrder> {
    return await this.shipmentOrderService.updateDispatcher(
      id,
      dto.dispatcher_id,
    );
  }

  async remove(id: number): Promise<void> {
    const quoteManager = await this.findOne(+id);
    if (!quoteManager) {
      throw new NotFoundException(`Quote manager with ID ${id} not found`);
    }
    await this.quoteManagerRepository.remove(quoteManager);
  }

  async getDashboardSummary(user: any) {
    return this.shipmentService.getDashboardSummary(user);
  }

  async getShipmentOrder(dto: ShipmentOrderFilterDto) {
    return await this.shipmentOrderService.findAll(dto);
  }

  async getFilteredQuoteManagers(
    baseConditions: { region_id: number; role: UserRoleEnum },
    isActive: boolean | undefined,
  ) {
    const query = this.quoteManagerRepository
      .createQueryBuilder('quote_managers')
      .leftJoinAndSelect('quote_managers.user', 'user')
      .where('quote_managers.deleted_at IS NULL');

    // Apply region and role filtering
    if (baseConditions.region_id) {
      query.andWhere('user.region_id = :regionId', {
        regionId: baseConditions.region_id,
      });
    }

    // Apply is_active filtering
    if (isActive !== undefined) {
      query.andWhere('user.is_active = :isActive', { isActive });
    }

    return await query.getMany();
  }

  // Dashboard statistics method for AdminService
  async getQuoteManagerEmployeeCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder();

    if (dto.region_id) {
      query.leftJoin(`${TableAlias.QUOTE_MANAGER}.user`, 'user');
      query.leftJoin('user.role', 'role');
      query.where('role.name = :qmRole', {
        qmRole: UserRoleEnum.QUOTE_MANAGER,
      });

      query.andWhere('user.region_id = :regionId', { regionId: dto.region_id });
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.QUOTE_MANAGER}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }
}
