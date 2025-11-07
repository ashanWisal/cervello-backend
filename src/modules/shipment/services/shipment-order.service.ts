import { TableAlias } from '@app/database/enums/table-alias.enum';
import { DashboardQueryDto, OrdersQueryDto } from '@app/modules/admin/dto';
import { AcceptRejectInviteDto } from '@app/modules/driver/dtos/accept-reject-invite.dto';
import { AssignDriverTruckDto } from '@app/modules/driver/dtos/assign-driver-truck.dto';
import { OrderAssignedFilters } from '@app/modules/driver/dtos/order-assigned.dto';
import { DriverTypeEnum } from '@app/modules/driver/Enums/driver-type.enum';
import { User } from '@app/modules/user/entities/user.entity';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import {
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateShipmentOrderDto } from '../dtos/create-shipment-order.dto';
import { ShipmentOrderFilterDto } from '../dtos/shipment-order-filter.dto';
import { UpdateShipmentOrderDto } from '../dtos/update-shipment-order.dto';
import { ShipmentOrder } from '../entities/shipment-order.entity';
import { AssigneeStatusEnum } from '../enums/assginee-status.enum';
import { DriverService } from '@app/modules/driver/driver.service';
import { ShipmentEmailService } from './shipment-email.service';
import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';
import { DocumentService } from '@app/modules/document/services/document.service';
import { DocumentableType } from '@app/modules/document/enums/documentable-type.enum';
import { DocumentTypeEnum } from '@app/shared/enums/document-type.enum';
import { NotificationService } from '@app/modules/notification/notification.service';
import {
  NotificationType,
  NotificationPriority,
} from '@app/modules/notification/entities/notification.entity';

@Injectable()
export class ShipmentOrderService {
  private readonly logger = new Logger(ShipmentOrderService.name);

  constructor(
    @InjectRepository(ShipmentOrder)
    private readonly shipmentOrderRepository: Repository<ShipmentOrder>,
    @Inject(forwardRef(() => DriverService))
    private readonly driverService: DriverService,
    @Inject(forwardRef(() => ShipmentEmailService))
    private readonly shipmentEmailService: ShipmentEmailService,
    private readonly documentService: DocumentService,
    private readonly notificationService: NotificationService,
  ) {}

  private queryBuilder(alias: string): SelectQueryBuilder<ShipmentOrder> {
    return this.shipmentOrderRepository.createQueryBuilder(alias);
  }

  async findAll(filterDto: ShipmentOrderFilterDto) {
    const {
      shipment_type_id,
      dispatcher_id,
      customer_id,
      negotiating_status,
      driver_id,
      assignee_id,
      quotation_manager_id,
    } = filterDto;

    try {
      const query = this.queryBuilder('shipment_orders')
        .leftJoinAndSelect('shipment_orders.shipment', 'shipment')
        .leftJoinAndSelect('shipment.customer', 'customer')
        .leftJoinAndSelect('shipment.packages', 'packages')
        .leftJoinAndSelect('customer.user', 'customerUser')
        .leftJoinAndSelect('shipment_orders.dispatcher', 'dispatcher')
        .leftJoinAndSelect('dispatcher.user', 'dispatcherUser')
        .leftJoinAndSelect('shipment_orders.truck', 'truck')
        .leftJoinAndSelect('shipment_orders.driver', 'driver')
        .leftJoinAndSelect('shipment_orders.assignee', 'assignee')
        .leftJoinAndSelect('driver.user', 'driverUser')
        .leftJoinAndSelect('assignee.user', 'assigneeUser');

      if (!!shipment_type_id) {
        query.andWhere('shipment.shipment_type_id = :shipment_type_id', {
          shipment_type_id,
        });
      }

      if (dispatcher_id === 'not_null') {
        query.andWhere('shipment_orders.dispatcher_id IS NOT NULL');
      } else if (dispatcher_id === null || dispatcher_id === 'null') {
        query.andWhere('shipment_orders.dispatcher_id IS NULL');
      } else if (dispatcher_id !== undefined) {
        query.andWhere('shipment_orders.dispatcher_id = :dispatcher_id', {
          dispatcher_id,
        });
      }
      // Special case: When both driver_id and assignee_id are 'not_null',
      // it means "show shipments assigned to ANYONE" (driver OR assignee)
      if (driver_id === 'not_null' && assignee_id === 'not_null') {
        this.logger.log(
          '[findAll] Filtering for shipments with either driver OR assignee assigned',
        );
        query.andWhere(
          '(shipment_orders.driver_id IS NOT NULL OR shipment_orders.assignee_id IS NOT NULL)',
        );
      } else {
        // Filter by specific driver_id
        if (driver_id !== undefined) {
          if (driver_id === null || driver_id === 'null') {
            this.logger.log('[findAll] Filtering for NULL driver_id');
            query.andWhere('shipment_orders.driver_id IS NULL');
          } else if (driver_id === 'not_null') {
            this.logger.log('[findAll] Filtering for NOT NULL driver_id');
            query.andWhere(
              'shipment_orders.driver_id IS NOT NULL OR shipment_orders.assignee_status = :rejected',
              {
                rejected: AssigneeStatusEnum.REJECTED,
              },
            );
          } else {
            this.logger.log(
              `[findAll] Filtering for specific driver_id: ${driver_id}`,
            );
            query.andWhere('shipment_orders.driver_id = :driver_id', {
              driver_id,
            });
          }
        }

        // Filter by specific assignee_id
        if (assignee_id !== undefined) {
          if (assignee_id === null || assignee_id === 'null') {
            this.logger.log('[findAll] Filtering for NULL assignee_id');
            query.andWhere(
              'shipment_orders.assignee_id IS NULL OR shipment_orders.assignee_status = :rejected',
              {
                rejected: AssigneeStatusEnum.REJECTED,
              },
            );
            query.andWhere('shipment.shipment_type_id = :shipment_type_id', {
              shipment_type_id,
            });
          } else if (assignee_id === 'not_null') {
            this.logger.log('[findAll] Filtering for NOT NULL assignee_id');
            query.andWhere('shipment_orders.assignee_id IS NOT NULL');
          } else {
            this.logger.log(
              `[findAll] Filtering for specific assignee_id: ${assignee_id}`,
            );
            query.andWhere('shipment_orders.assignee_id = :assignee_id', {
              assignee_id,
            });
            query.andWhere('shipment.shipment_type_id = :shipment_type_id', {
              shipment_type_id,
            });
          }
        }
      }

      if (!!negotiating_status) {
        query.andWhere('shipment.negotiating_status = :negotiating_status', {
          negotiating_status,
        });
      }

      if (!!customer_id) {
        query.andWhere('shipment.customer_id = :customer_id', {
          customer_id,
        });
      }
      if (!!quotation_manager_id) {
        query.andWhere(
          'shipment.quotation_manager_id = :quotation_manager_id',
          {
            quotation_manager_id,
          },
        );
      }

      const shipmentOrders = await query.getMany();

      // Fetch documents for Door-to-Door shipments
      for (const order of shipmentOrders) {
        {
          try {
            const documents = await this.documentService.list(null, {
              documentable_id: order.shipment.id,
              documentable_type: DocumentableType.SHIPMENT,
            });
            order.shipment['documents'] = documents;
          } catch (error) {
            this.logger.error(
              'Failed to fetch shipment documents:',
              error.stack,
            );
            order.shipment['documents'] = [];
          }
        }
      }

      return shipmentOrders;
    } catch (error) {
      throw error;
    }
  }

  async createShipmentOrder(
    dto: CreateShipmentOrderDto,
  ): Promise<ShipmentOrder> {
    const shipmentOrder = this.shipmentOrderRepository.create(dto);
    return await this.shipmentOrderRepository.save(shipmentOrder);
  }

  async updateDispatcher(
    id: number,
    dispatcher_id: number,
  ): Promise<ShipmentOrder> {
    const shipmentOrder = await this.findOne(id);

    // Store previous status before updating
    const previousStatus = shipmentOrder.delivery_status;

    // Update the fields
    shipmentOrder.dispatcher_id = dispatcher_id;
    shipmentOrder.delivery_status = DeliveryStatusEnum.DISPATCHED;
    shipmentOrder.dispatched_date = new Date();

    // Save to database
    const updatedOrder = await this.shipmentOrderRepository.save(shipmentOrder);

    // Verify the update was successful
    if (updatedOrder.dispatcher_id !== dispatcher_id) {
      throw new Error(
        `Failed to update dispatcher_id. Expected: ${dispatcher_id}, Got: ${updatedOrder.dispatcher_id}`,
      );
    }

    // Send status change notifications (customer notification about dispatch preparation)
    await this.createStatusChangeNotifications(
      updatedOrder,
      previousStatus, // previous status
      DeliveryStatusEnum.DISPATCHED, // new status
    );

    // Send email notification to dispatcher and customer
    try {
      await this.shipmentEmailService.notifyDispatcherAndCustomerOnAssignment(
        id,
      );
    } catch (error) {
      console.error(
        ` Error sending email notification for shipment order ${id}:`,
        error,
      );
    }

    // Send in-app notifications to dispatcher and customer
    try {
      // Get full order with all relations needed for notifications
      const fullOrder = await this.shipmentOrderRepository.findOne({
        where: { id: updatedOrder.id },
        relations: [
          'dispatcher',
          'dispatcher.user',
          'shipment',
          'shipment.customer',
          'shipment.customer.user',
        ],
      });

      if (fullOrder?.dispatcher?.user_id) {
        const dispatcherUserId = fullOrder.dispatcher.user_id;

        // Notify dispatcher about assignment
        await this.notificationService.createNotification({
          type: NotificationType.DISPATCHER_QUOTE_ASSIGNMENT,
          message: `New shipment assignment #${updatedOrder.shipment?.reference_number || updatedOrder.id} (${updatedOrder.shipment?.pickup_location || 'Unknown'} → ${updatedOrder.shipment?.drop_off_location || 'Unknown'}) - Find driver and truck`,
          recipient_id: dispatcherUserId,
          priority: NotificationPriority.HIGH,
          metadata: {
            shipmentOrderId: updatedOrder.id,
            shipmentId: updatedOrder.shipment_id,
            pickupLocation: updatedOrder.shipment?.pickup_location,
            dropoffLocation: updatedOrder.shipment?.drop_off_location,
            referenceNumber: updatedOrder.shipment?.reference_number,
            deliveryStatus: updatedOrder.delivery_status,
          },
          action_url: `/dispatcher/dispatch-request`,
        });

        // Notify customer about dispatcher assignment
        const customerId = fullOrder.shipment?.customer?.user?.id;
        if (customerId) {
          await this.notificationService.createNotification({
            type: NotificationType.QUOTE_ASSIGNED_TO_DISPATCHER,
            message: `Your shipment #${updatedOrder.shipment?.reference_number || updatedOrder.id} has been assigned to a dispatcher. Driver and truck assignment will follow soon.`,
            recipient_id: customerId,
            priority: NotificationPriority.HIGH,
            metadata: {
              shipmentOrderId: updatedOrder.id,
              shipmentId: updatedOrder.shipment_id,
              pickupLocation: updatedOrder.shipment?.pickup_location,
              dropoffLocation: updatedOrder.shipment?.drop_off_location,
              referenceNumber: updatedOrder.shipment?.reference_number,
              dispatcherId: dispatcher_id,
            },
            action_url: `/customer/shipments/${updatedOrder.id}`,
          });
          console.log(
            '✅ Customer notification sent for dispatcher assignment:',
            customerId,
          );
        }
      }
    } catch (error) {
      this.logger.error(
        'Failed to create notifications for dispatcher assignment:',
        error.stack,
      );
      // Don't fail the assignment if notification fails
    }

    return updatedOrder;
  }

  async findOne(id: number | string): Promise<ShipmentOrder> {
    const query = this.queryBuilder('shipment_order')
      .leftJoinAndSelect('shipment_order.dispatcher', 'dispatcher')
      .leftJoinAndSelect('shipment_order.shipment', 'shipment')
      .leftJoinAndSelect('shipment.packages', 'packages')
      .leftJoinAndSelect(
        'shipment_order.assignee',
        'assignee',
        'shipment_order.assignee_id IS NOT NULL',
      )
      .leftJoinAndSelect(
        'shipment_order.driver',
        'driver',
        'shipment_order.driver_id IS NOT NULL',
      )
      .leftJoinAndSelect(
        'shipment_order.truck',
        'truck',
        'shipment_order.truck_id IS NOT NULL',
      )
      .leftJoinAndSelect('driver.user', 'driverUser')
      .leftJoinAndSelect('assignee.user', 'assigneeUser')
      .leftJoinAndSelect('shipment.customer', 'customer')
      .leftJoinAndSelect('customer.user', 'customerUser')
      .leftJoinAndSelect('dispatcher.user', 'dispatcherUser')
      .where('shipment_order.id = :id', { id });

    const shipmentOrder = await query.getOne();

    if (!shipmentOrder) {
      throw new NotFoundException(`Shipment Order with ID ${id} not found`);
    }

    // Fetch associated documents for all shipments (including chat-uploaded documents)
    try {
      const documents = await this.documentService.list(null, {
        documentable_id: shipmentOrder.shipment.id,
        documentable_type: DocumentableType.SHIPMENT,
      });
      shipmentOrder.shipment['documents'] = documents;
    } catch (error) {
      this.logger.error('Failed to fetch shipment documents:', error.stack);
      shipmentOrder.shipment['documents'] = [];
    }

    return shipmentOrder;
  }

  async update(
    id: number,
    dto: UpdateShipmentOrderDto,
  ): Promise<ShipmentOrder> {
    try {
      const shipmentOrder = await this.findOne(id);

      if (!shipmentOrder) {
        throw new NotFoundException('Shipment order not found');
      }

      // Store previous status for comparison
      const previousDeliveryStatus = shipmentOrder.delivery_status;

      const isW2DriverAssignment =
        dto.driver_id && dto.assigned_driver_type === DriverTypeEnum.W2;
      const isLeaseOwnDriverAssignment =
        dto.assigned_driver_type === DriverTypeEnum.LEASE_OWN;

      if (dto.assignee_id || dto.driver_id) {
        if (isLeaseOwnDriverAssignment) {
          shipmentOrder.assignee_status = AssigneeStatusEnum.ACCEPTED;
        } else {
          shipmentOrder.assignee_status = AssigneeStatusEnum.PENDING;
        }
      }
      const updated = Object.assign(shipmentOrder, dto);

      const updatedDriver = await this.shipmentOrderRepository.save(updated);

      if (isW2DriverAssignment) {
        await this.shipmentEmailService.notifyW2DriverOnAssignment(id);
      }

      // Create notifications for status changes
      await this.createStatusChangeNotifications(
        updatedDriver,
        previousDeliveryStatus,
        dto.delivery_status,
      );

      return updatedDriver;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to update Shipment order',
        error.message,
      );
    }
  }

  async updatePartnerInvite(
    order_id: number,
    inviteFlag: AcceptRejectInviteDto,
  ) {
    try {
      const { assignee_status } = inviteFlag;

      const shipmentOrder = await this.findOne(order_id);
      if (!shipmentOrder) {
        throw new NotFoundException('Shipment order not found');
      }

      if (assignee_status === AssigneeStatusEnum.REJECTED) {
        shipmentOrder.assignee_status = AssigneeStatusEnum.REJECTED;
        shipmentOrder.assignee_id = null;
        shipmentOrder.assignee = null;
        shipmentOrder.driver_id = null;
        shipmentOrder.driver = null;
        shipmentOrder.assigned_driver_type = null;
        shipmentOrder.truck_id = null;
        shipmentOrder.truck = null;
        shipmentOrder.delivery_status = DeliveryStatusEnum.PENDING;
      } else {
        shipmentOrder.assignee_status = assignee_status;
      }

      return await this.shipmentOrderRepository.save(shipmentOrder);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to update shipment order',
        error.message,
      );
    }
  }

  async assignDriverandTruck(
    user: User,
    id: number,
    dto: AssignDriverTruckDto,
  ) {
    const shipmentOrder = await this.findOne(id);

    if (!shipmentOrder) {
      throw new NotFoundException('Shipment order not found');
    }
    try {
      shipmentOrder.driver_id = dto.driver_id;
      shipmentOrder.truck_id = dto.truck_id;
      shipmentOrder.assigned_driver_type = user.role
        .name as unknown as DriverTypeEnum;
      shipmentOrder.assignee_id = user.id;
      shipmentOrder.delivery_status = DeliveryStatusEnum.DISPATCHED;

      const updatedOrder =
        await this.shipmentOrderRepository.save(shipmentOrder);

      // Create notifications for driver assignment
      await this.createDriverAssignmentNotifications(updatedOrder, user, dto);

      return updatedOrder;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to assign driver and truck',
        error.message,
      );
    }
  }

  // Helper method to create notifications when driver is assigned
  private async createDriverAssignmentNotifications(
    shipmentOrder: ShipmentOrder,
    assignedByUser: User,
    dto: AssignDriverTruckDto,
  ) {
    try {
      // Get driver details to notify them
      if (dto.driver_id) {
        const driver = await this.driverService.findOne(dto.driver_id);
        const driverUserId = driver?.user_id;

        if (driverUserId) {
          // Notify driver about assignment
          await this.notificationService.createNotification({
            type: NotificationType.DRIVER_ASSIGNMENT_RECEIVED,
            message: `You have been assigned to shipment #${shipmentOrder.shipment?.reference_number || shipmentOrder.id} (${shipmentOrder.shipment?.pickup_location || 'Unknown'} → ${shipmentOrder.shipment?.drop_off_location || 'Unknown'})`,
            recipient_id: driverUserId,
            sender_id: assignedByUser.id,
            priority: NotificationPriority.HIGH,
            metadata: {
              shipmentOrderId: shipmentOrder.id,
              shipmentId: shipmentOrder.shipment_id,
              pickupLocation: shipmentOrder.shipment?.pickup_location,
              dropoffLocation: shipmentOrder.shipment?.drop_off_location,
              referenceNumber: shipmentOrder.shipment?.reference_number,
              truckId: dto.truck_id,
              assignedBy: assignedByUser.full_name,
            },
            action_url: `/driver/assignments/${shipmentOrder.id}`,
          });
        }
      }

      // Notify dispatcher about driver assignment (confirmation notification)
      const dispatcherUserId = assignedByUser.id; // The user who assigned is typically the dispatcher
      if (assignedByUser.role?.name === 'dispatcher') {
        await this.notificationService.createNotification({
          type: NotificationType.DRIVER_ASSIGNED_TO_LOAD,
          message: `Driver ${dto.driver_id ? 'assigned' : 'updated'} for shipment #${shipmentOrder.shipment?.reference_number || shipmentOrder.id}`,
          recipient_id: dispatcherUserId,
          priority: NotificationPriority.MEDIUM,
          metadata: {
            shipmentOrderId: shipmentOrder.id,
            shipmentId: shipmentOrder.shipment_id,
            driverId: dto.driver_id,
            truckId: dto.truck_id,
            referenceNumber: shipmentOrder.shipment?.reference_number,
          },
          action_url: `/dispatcher/dispatch-request`,
        });
      }

      // Notify customer about driver assignment
      const customerId = shipmentOrder.shipment?.customer?.user?.id;
      if (customerId) {
        await this.notificationService.createNotification({
          type: NotificationType.DRIVER_ASSIGNED_TO_SHIPMENT,
          message: `A driver has been assigned to your shipment #${shipmentOrder.shipment?.reference_number || shipmentOrder.id} (${shipmentOrder.shipment?.pickup_location || 'Unknown'} → ${shipmentOrder.shipment?.drop_off_location || 'Unknown'})`,
          recipient_id: customerId,
          priority: NotificationPriority.HIGH,
          metadata: {
            shipmentOrderId: shipmentOrder.id,
            shipmentId: shipmentOrder.shipment_id,
            pickupLocation: shipmentOrder.shipment?.pickup_location,
            dropoffLocation: shipmentOrder.shipment?.drop_off_location,
            referenceNumber: shipmentOrder.shipment?.reference_number,
            driverId: dto.driver_id,
            truckId: dto.truck_id,
          },
          action_url: `/customer/shipments`,
        });
      }
    } catch (error) {
      this.logger.error(
        'Failed to create driver assignment notifications:',
        error.stack,
      );
    }
  }

  // Helper method to create notifications when delivery status changes
  private async createStatusChangeNotifications(
    shipmentOrder: ShipmentOrder,
    previousStatus: DeliveryStatusEnum,
    newStatus: DeliveryStatusEnum,
  ) {
    try {
      if (!newStatus || previousStatus === newStatus) {
        return; // No status change
      }

      // Get dispatcher user ID for notifications
      let dispatcherUserId: number | null = null;
      if (shipmentOrder.dispatcher?.user_id) {
        dispatcherUserId = shipmentOrder.dispatcher.user_id;
      } else if (shipmentOrder.dispatcher_id) {
        // Load dispatcher if not included
        const fullOrder = await this.shipmentOrderRepository.findOne({
          where: { id: shipmentOrder.id },
          relations: ['dispatcher', 'dispatcher.user'],
        });
        dispatcherUserId = fullOrder?.dispatcher?.user_id || null;
      }

      // Handle Dispatched notification (when dispatcher starts working on shipment)
      if (
        newStatus === DeliveryStatusEnum.DISPATCHED &&
        previousStatus !== DeliveryStatusEnum.DISPATCHED
      ) {
        // Notify customer that shipment is being prepared for dispatch
        const customerId = shipmentOrder.shipment?.customer?.user?.id;
        if (customerId) {
          await this.notificationService.createNotification({
            type: NotificationType.QUOTE_STATUS_UPDATED, // Using existing type as this is a status update
            message: `Your shipment #${shipmentOrder.shipment?.reference_number || shipmentOrder.id} is being prepared for dispatch. Driver assignment is in progress.`,
            recipient_id: customerId,
            priority: NotificationPriority.HIGH,
            metadata: {
              shipmentOrderId: shipmentOrder.id,
              shipmentId: shipmentOrder.shipment_id,
              referenceNumber: shipmentOrder.shipment?.reference_number,
              pickupLocation: shipmentOrder.shipment?.pickup_location,
              dropoffLocation: shipmentOrder.shipment?.drop_off_location,
              previousStatus,
              newStatus,
              stage: 'dispatch_preparation',
            },
            action_url: `/customer/shipments`,
          });
        }
      }

      // Handle Cargo Picked Up notification
      if (
        newStatus === DeliveryStatusEnum.IN_TRANSIT &&
        previousStatus !== DeliveryStatusEnum.IN_TRANSIT
      ) {
        if (dispatcherUserId) {
          await this.notificationService.createNotification({
            type: NotificationType.CARGO_PICKED_UP,
            message: `Cargo picked up for shipment #${shipmentOrder.shipment?.reference_number || shipmentOrder.id} - Monitor delivery progress`,
            recipient_id: dispatcherUserId,
            priority: NotificationPriority.HIGH,
            metadata: {
              shipmentOrderId: shipmentOrder.id,
              shipmentId: shipmentOrder.shipment_id,
              referenceNumber: shipmentOrder.shipment?.reference_number,
              pickupLocation: shipmentOrder.shipment?.pickup_location,
              dropoffLocation: shipmentOrder.shipment?.drop_off_location,
              previousStatus,
              newStatus,
            },
            action_url: `/dispatcher/dispatch-request`,
          });
        }

        // Also notify customer about shipment in transit
        const customerId = shipmentOrder.shipment?.customer?.user?.id;
        if (customerId) {
          await this.notificationService.createNotification({
            type: NotificationType.SHIPMENT_IN_TRANSIT,
            message: `Your shipment #${shipmentOrder.shipment?.reference_number || shipmentOrder.id} is now in transit`,
            recipient_id: customerId,
            priority: NotificationPriority.HIGH,
            metadata: {
              shipmentOrderId: shipmentOrder.id,
              shipmentId: shipmentOrder.shipment_id,
              referenceNumber: shipmentOrder.shipment?.reference_number,
              pickupLocation: shipmentOrder.shipment?.pickup_location,
              dropoffLocation: shipmentOrder.shipment?.drop_off_location,
              previousStatus,
              newStatus,
            },
            action_url: `/customer/shipments`,
          });
        }
      }

      // Handle Delivery Completed notification
      if (
        newStatus === DeliveryStatusEnum.DELIVERED &&
        previousStatus !== DeliveryStatusEnum.DELIVERED
      ) {
        if (dispatcherUserId) {
          await this.notificationService.createNotification({
            type: NotificationType.DELIVERY_COMPLETED,
            message: `Shipment #${shipmentOrder.shipment?.reference_number || shipmentOrder.id} delivered successfully - Update records`,
            recipient_id: dispatcherUserId,
            priority: NotificationPriority.HIGH,
            metadata: {
              shipmentOrderId: shipmentOrder.id,
              shipmentId: shipmentOrder.shipment_id,
              referenceNumber: shipmentOrder.shipment?.reference_number,
              pickupLocation: shipmentOrder.shipment?.pickup_location,
              dropoffLocation: shipmentOrder.shipment?.drop_off_location,
              previousStatus,
              newStatus,
            },
            action_url: `/dispatcher/dispatch-request`,
          });
        }

        // Also notify customer about delivery completion
        const customerId = shipmentOrder.shipment?.customer?.user?.id;
        if (customerId) {
          await this.notificationService.createNotification({
            type: NotificationType.DELIVERY_COMPLETED,
            message: `Your shipment #${shipmentOrder.shipment?.reference_number || shipmentOrder.id} has been delivered successfully`,
            recipient_id: customerId,
            priority: NotificationPriority.HIGH,
            metadata: {
              shipmentOrderId: shipmentOrder.id,
              shipmentId: shipmentOrder.shipment_id,
              referenceNumber: shipmentOrder.shipment?.reference_number,
              pickupLocation: shipmentOrder.shipment?.pickup_location,
              dropoffLocation: shipmentOrder.shipment?.drop_off_location,
            },
            action_url: `/customer/shipments`,
          });
        }
      }
    } catch (error) {
      console.error('❌ Failed to create status change notifications:', error);
      this.logger.error(
        'Failed to create status change notifications:',
        error.stack,
      );
    }
  }

  async findOrderForPartners(filterDto: Partial<OrderAssignedFilters>) {
    const {
      shipment_id,
      dispatcher_id,
      driver_id,
      shipment_type_id,
      assignee_id,
      assignee_status,
      assigned_driver_type,
      delivery_status,
      order_status,
      dispatched_date,
      estimated_delivery_date,
      mode_of_transport,
      notes,
      issues,
      receipt,
      truck_id,
    } = filterDto || {};

    const query = this.queryBuilder(`${TableAlias.SHIPMENT_ORDER}`)
      .leftJoinAndSelect(`${TableAlias.SHIPMENT_ORDER}.driver`, `driver`)
      .leftJoinAndSelect(
        `${TableAlias.SHIPMENT_ORDER}.dispatcher`,
        `dispatcher`,
      )
      .leftJoinAndSelect(`${TableAlias.SHIPMENT_ORDER}.assignee`, `assignee`)
      .leftJoinAndSelect(`${TableAlias.SHIPMENT_ORDER}.truck`, `truck`)
      .leftJoinAndSelect(`${TableAlias.SHIPMENT_ORDER}.shipment`, `shipment`)
      .leftJoinAndSelect('shipment.customer', 'customer')
      .leftJoinAndSelect('customer.user', 'customerUser')
      .leftJoinAndSelect('driver.user', 'driverUser')
      .leftJoinAndSelect('assignee.user', 'assigneeUser')
      .leftJoinAndSelect('dispatcher.user', 'dispatcherUser');

    if (!!shipment_type_id) {
      query.andWhere(`shipment.shipment_type_id = :shipment_type_id`, {
        shipment_type_id,
      });
    }

    if (shipment_id !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.shipment_id = :shipment_id`,
        { shipment_id },
      );
    }

    if (dispatcher_id !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.dispatcher_id = :dispatcher_id`,
        { dispatcher_id },
      );
    }

    if (driver_id === 'not_null') {
      query.andWhere(`${TableAlias.SHIPMENT_ORDER}.driver_id IS NOT NULL`);
    } else if (driver_id === null) {
      query.andWhere(`${TableAlias.SHIPMENT_ORDER}.driver_id IS NULL`);
    } else if (driver_id !== undefined) {
      query.andWhere(`${TableAlias.SHIPMENT_ORDER}.driver_id = :driver_id`, {
        driver_id,
      });
    }

    if (assignee_id !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.assignee_id = :assignee_id`,
        { assignee_id },
      );
    }

    if (assignee_status !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.assignee_status = :assignee_status`,
        { assignee_status },
      );
    }

    if (assigned_driver_type !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.assigned_driver_type = :assigned_driver_type`,
        { assigned_driver_type },
      );
    }

    if (delivery_status !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.delivery_status = :delivery_status`,
        { delivery_status },
      );
    }

    if (order_status !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.order_status = :order_status`,
        { order_status },
      );
    }

    if (dispatched_date !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.dispatched_date = :dispatched_date`,
        { dispatched_date },
      );
    }

    if (estimated_delivery_date !== undefined) {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.estimated_delivery_date = :estimated_delivery_date`,
        { estimated_delivery_date },
      );
    }

    if (mode_of_transport !== undefined && mode_of_transport !== '') {
      query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.mode_of_transport LIKE :mode_of_transport`,
        { mode_of_transport: `%${mode_of_transport}%` },
      );
    }

    if (notes !== undefined && notes !== '') {
      query.andWhere(`${TableAlias.SHIPMENT_ORDER}.notes LIKE :notes`, {
        notes: `%${notes}%`,
      });
    }

    if (issues !== undefined && issues !== '') {
      query.andWhere(`${TableAlias.SHIPMENT_ORDER}.issues LIKE :issues`, {
        issues: `%${issues}%`,
      });
    }

    if (receipt !== undefined && receipt !== '') {
      query.andWhere(`${TableAlias.SHIPMENT_ORDER}.receipt LIKE :receipt`, {
        receipt: `%${receipt}%`,
      });
    }

    if (truck_id !== undefined) {
      query.andWhere(`${TableAlias.SHIPMENT_ORDER}.truck_id = :truck_id`, {
        truck_id,
      });
    }

    return await query.getMany();
  }

  async getOrders(user: User, queryDto?: OrdersQueryDto) {
    const { order_status, start_date, end_date } = queryDto || {};

    let adminRegionId: number | undefined;

    if (user.role === (UserRoleEnum.ADMIN as unknown)) {
      adminRegionId = user.region_id;
    }
    // Always filter by admin's region

    let query = this.queryBuilder(`${TableAlias.SHIPMENT_ORDER}`)
      .leftJoinAndSelect('shipment_orders.shipment', 'shipment')
      .leftJoinAndSelect('shipment_orders.driver', 'driver')
      .leftJoinAndSelect('driver.user', 'user')
      .leftJoinAndSelect('shipment.customer', 'customer')
      .leftJoinAndSelect('customer.user', 'customerUser');

    // Filter by admin's region
    if (adminRegionId) {
      query = query.where(
        '(shipment.pickup_country_id = :regionId OR shipment.drop_off_country_id = :regionId)',
        { regionId: adminRegionId },
      );
    }

    // Filter by order status if provided
    if (order_status) {
      query = query.andWhere('shipment_orders.order_status = :orderStatus', {
        orderStatus: order_status,
      });
    }

    // Filter by date range if provided
    if (start_date && end_date) {
      query = query.andWhere(
        'shipment_orders.created_at BETWEEN :startDate AND :endDate',
        { startDate: start_date, endDate: end_date },
      );
    }

    // Order by created date (newest first)
    query = query.orderBy('shipment_orders.created_at', 'DESC');

    // Get total count for pagination

    // Apply pagination
    // const total = await query.getCount();
    // const skip = (page - 1) * limit;
    // query = query.skip(skip).take(limit);
    // const totalPages = Math.ceil(total / limit);

    return await query.getMany();
  }

  async getStats(user: User): Promise<any> {
    // First, get the driver information for this user using the driver service
    const driver = await this.driverService.getDriverByUserId(user.id);

    if (!driver) {
      throw new NotFoundException('Driver not found for the user');
    }

    const baseQuery = this.queryBuilder(`${TableAlias.SHIPMENT_ORDER}`)
      .leftJoin(`${TableAlias.SHIPMENT_ORDER}.driver`, 'driver')
      .where(`${TableAlias.SHIPMENT_ORDER}.deleted_at IS NULL`)
      .andWhere('driver.id = :driverId', { driverId: driver.id });

    const totalCount = await baseQuery.getCount();
    return {
      driver_id: driver.id,
      total_assigned_shipments: totalCount,
    };
  }

  // Dashboard statistics methods for AdminService
  async getCompletedOrdersCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder(`${TableAlias.SHIPMENT_ORDER}`)
      .leftJoin(`${TableAlias.SHIPMENT_ORDER}.shipment`, 'shipments')
      .where(`${TableAlias.SHIPMENT_ORDER}.order_status = :completedStatus`, {
        completedStatus: DeliveryStatusEnum.COMPLETED,
      })
      .andWhere(`${TableAlias.SHIPMENT_ORDER}.deleted_at IS NULL`);

    if (dto.region_id) {
      query = query.andWhere(
        '(shipments.pickup_country_id = :regionId OR shipments.drop_off_country_id = :regionId)',
        { regionId: dto.region_id },
      );
    }

    if (dto.end_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }

  async getTotalRevenue(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder(`${TableAlias.SHIPMENT_ORDER}`)
      .leftJoin(`${TableAlias.SHIPMENT_ORDER}.shipment`, 'shipments')
      .select('SUM(shipments.quote_amount)', 'total_revenue')
      .where(`${TableAlias.SHIPMENT_ORDER}.deleted_at IS NULL`);

    if (dto.region_id) {
      query = query.andWhere(
        '(shipments.pickup_country_id = :regionId OR shipments.drop_off_country_id = :regionId)',
        { regionId: dto.region_id },
      );
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.SHIPMENT_ORDER}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    const result = await query.getRawOne();
    return parseFloat(result?.total_revenue || '0');
  }

  async updateDeliveryStatus(
    id: number,
    status: string,
    files?: Express.Multer.File[],
    user?: User,
  ): Promise<ShipmentOrder> {
    try {
      const shipmentOrder = await this.findOne(id);

      if (!shipmentOrder) {
        throw new NotFoundException('Shipment order not found');
      }

      // Validate the status
      const validStatuses = Object.values(DeliveryStatusEnum);

      if (!validStatuses.includes(status as DeliveryStatusEnum)) {
        throw new Error(
          `Invalid status: ${status}. Valid statuses are: ${validStatuses.join(', ')}`,
        );
      }

      const previousStatus = shipmentOrder.delivery_status;

      // Check if documents are required based on user role and status
      const isW2User =
        user?.role?.name === UserRoleEnum.W2 ||
        user?.role?.name === UserRoleEnum.LEASE_OWN;
      const requiresDocuments =
        isW2User &&
        (status === DeliveryStatusEnum.IN_TRANSIT ||
          status === DeliveryStatusEnum.DELIVERED);

      // Validate document requirements
      if (requiresDocuments && (!files || files.length === 0)) {
        throw new BadRequestException(
          `Documents are required when updating status to ${status}`,
        );
      }

      // Handle document uploads if files are provided
      if (files && files.length > 0) {
        this.logger.log(
          `Processing ${files.length} files for shipment order ${id}`,
        );
        let documentType: DocumentTypeEnum;
        let description: string;

        switch (status) {
          case DeliveryStatusEnum.IN_TRANSIT:
            documentType = DocumentTypeEnum.PACKAGING;
            description = `Packaging document uploaded when marking as in-transit`;
            break;

          case DeliveryStatusEnum.DELIVERED:
            documentType = DocumentTypeEnum.PROOF_OF_DELIVERY;
            description = `Proof of delivery document uploaded when marking as delivered`;
            break;

          default:
            documentType = DocumentTypeEnum.OTHER;
            description = `Document uploaded when marking as ${status}`;
            break;
        }

        try {
          const documentsMeta = files.map((file) => ({
            type: documentType,
            name: file.originalname,
            description: description,
            uploaded_at: new Date().toISOString(),
            shipment_order_id: id,
          }));

          const metaData = JSON.stringify(documentsMeta);

          await this.documentService.uploadAndSaveDocuments(
            files,
            metaData,
            user,
            shipmentOrder.shipment.id,
            DocumentableType.SHIPMENT,
          );
        } catch (documentError) {
          this.logger.error(
            `Failed to upload documents for shipment order ${id}:`,
            documentError.stack,
          );
          this.logger.error(`Document error details: ${documentError.message}`);

          // If documents are required, throw error; otherwise continue
          if (requiresDocuments) {
            throw new InternalServerErrorException(
              'Failed to upload required documents',
              documentError.message,
            );
          }
          // Continue with status update even if optional document upload fails
        }
      } else {
        this.logger.log(`No files provided for shipment order ${id}`);
      }

      // Update the delivery status
      shipmentOrder.delivery_status = status as DeliveryStatusEnum;

      // Update order_status based on delivery_status
      if (status === DeliveryStatusEnum.IN_TRANSIT) {
        shipmentOrder.order_status = DeliveryStatusEnum.IN_TRANSIT;
      } else if (status === DeliveryStatusEnum.COMPLETED) {
        shipmentOrder.order_status = DeliveryStatusEnum.COMPLETED;
      }

      const updatedOrder =
        await this.shipmentOrderRepository.save(shipmentOrder);

      // Create status change notifications
      await this.createStatusChangeNotifications(
        updatedOrder,
        previousStatus,
        status as DeliveryStatusEnum,
      );

      this.logger.log(
        `Shipment order ${id} status updated to ${status}${files ? ` with ${files.length} documents` : ''}`,
      );

      return updatedOrder;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to update delivery status',
        error.message,
      );
    }
  }

  async getTrackingInfo(trackingId: string): Promise<ShipmentOrder> {
    return await this.queryBuilder(`${TableAlias.SHIPMENT_ORDER}`)
      .where(`${TableAlias.SHIPMENT_ORDER}.tracking_id = :trackingId`, {
        trackingId,
      })
      .getOne();
  }
}
