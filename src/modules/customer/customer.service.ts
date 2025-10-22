import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { DashboardQueryDto } from '../admin/dto';
import { AuthService } from '../auth/auth.service';
import { ShipmentOrderFilterDto } from '../shipment/dtos/shipment-order-filter.dto';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { ShipmentService } from '../shipment/services/shipment.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { QuoteAcceptReject } from './dto/quote-accept-reject.dto';
import { UpdateCustomerDto } from './dto/update.customer.dto';
import { Customer } from './entities/customer.entity';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { DashboardQueryDto } from '../admin/dto';
import { NotificationService } from '../notification/notification.service';
import { NotificationHelper } from '../notification/notification.helper';
import { NotificationType } from '../notification/entities/notification.entity';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly authService: AuthService,
    private readonly shipmentService: ShipmentService,
    private readonly shipmentOrderService: ShipmentOrderService,
    private readonly notificationService: NotificationService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Customer> {
    return this.customerRepository.createQueryBuilder(TableAlias.CUSTOMER);
  }

  async create(dto: CreateCustomerDto) {
    if (!dto.user) {
      throw new BadRequestException('User data is required to create Customer');
    }

    const createdUser = await this.authService.register(dto.user);

    const entity = this.customerRepository.create({
      user: { id: createdUser.id },
    });

    console.log('entity before save:', entity);

    const customer = await this.customerRepository.save(entity);
    return { user: createdUser, customer };
  }

  async findAll(regionId?: number): Promise<Customer[]> {
    let query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.CUSTOMER}.user`, 'user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.is_verified = :isVerified', { isVerified: true })
      .andWhere('user.is_active = :isActive', { isActive: true });

    if (regionId) {
      query = query.andWhere('user.region_id = :regionId', {
        regionId: regionId,
      });
    }
    return await query.getMany();
  }

  async acceptOrReject(id: number, dto: QuoteAcceptReject) {
    return await this.shipmentService.acceptOrReject(id, dto);
  }

  // Dashboard statistics method for AdminService
  async getRegisteredCustomersCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder();

    if (dto.region_id) {
      query.leftJoin(`${TableAlias.CUSTOMER}.user`, 'user');
      query.where('user.is_verified = :isVerified', { isVerified: true });
      query.andWhere('user.is_active = :isActive', { isActive: true });
      query.andWhere('user.region_id = :regionId', { regionId: dto.region_id });
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.CUSTOMER}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }

  async findOne(id: number): Promise<Customer> {
    return await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.CUSTOMER}.user`, 'user')
      .leftJoinAndSelect(`user.role`, 'role')
      .where(`${TableAlias.CUSTOMER}.id = :id`, { id })
      .getOne();
  }

  async update(id: number, customer: UpdateCustomerDto): Promise<Customer> {
    const entity = await this.queryBuilder()
      .where(`${TableAlias.CUSTOMER}.user_id = :id`, { id })
      .getOne();

    if (!entity) {
      throw new NotFoundException('Customer not found');
    }

    const updated = Object.assign(entity, customer);
    return await this.customerRepository.save(updated);
  }

  async remove(id: number): Promise<void> {
    await this.customerRepository.delete(id);
  }

  async getCustomer(id: number): Promise<Customer> {
    return await this.customerRepository.findOneBy({ user_id: id });
  }
  async getCustomerShipment(dto: ShipmentOrderFilterDto) {
    return await this.shipmentOrderService.findAll(dto);
  }

  // Notification Methods
  async notifyQuoteRequestSubmitted(
    customerId: number,
    customerName: string,
    quoteId: string,
  ) {
    const content = NotificationHelper.generateNotificationContent(
      NotificationType.QUOTE_REQUEST_SUBMITTED,
      { customerName, quoteId },
    );

    // Send notification to all quote managers
    await this.notificationService.createRoleBasedNotification(
      ['quote_manager'],
      {
        type: NotificationType.QUOTE_REQUEST_SUBMITTED,
        sender_id: customerId,
        ...content,
        metadata: { quote_id: quoteId, customer_name: customerName },
      },
    );
  }

  async notifyQuoteApprovedByCustomer(customerId: number, quoteId: string) {
    const content = NotificationHelper.generateNotificationContent(
      NotificationType.QUOTE_APPROVED_BY_CUSTOMER,
      { quoteId },
    );

    // Send notification to all quote managers
    await this.notificationService.createRoleBasedNotification(
      ['quote_manager'],
      {
        type: NotificationType.QUOTE_APPROVED_BY_CUSTOMER,
        sender_id: customerId,
        ...content,
        metadata: { quote_id: quoteId },
      },
    );
  }
}
