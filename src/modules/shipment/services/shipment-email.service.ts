import {
  Injectable,
  Logger,
  NotFoundException,
  forwardRef,
  Inject,
} from '@nestjs/common';
import { MailerUtil } from '@shared/helpers/mailer.util';
import { EmailTemplateHelper } from '@shared/helpers/email-template.helper';
import { UserService } from '@app/modules/user/user.service';
import { ShipmentService } from './shipment.service';
import { ShipmentOrderService } from './shipment-order.service';
import { QuoteManagerService } from '@app/modules/quote-manager/quote-manager.service';
import { DispatcherService } from '@app/modules/dispatcher/dispatcher.service';
import { DriverService } from '@app/modules/driver/driver.service';
import { ShipmentEmailNotificationDto } from '../dtos/shipment-email-notification.dto';
import { EmailRecipientDto } from '../dtos/email-recipient.dto';
import { CustomerService } from '@app/modules/customer/customer.service';

@Injectable()
export class ShipmentEmailService {
  private readonly logger = new Logger(ShipmentEmailService.name);

  constructor(
    private readonly mailerUtil: MailerUtil,
    private readonly userService: UserService,
    @Inject(forwardRef(() => ShipmentService))
    private readonly shipmentService: ShipmentService,
    @Inject(forwardRef(() => ShipmentOrderService))
    private readonly shipmentOrderService: ShipmentOrderService,
    private readonly quoteManagerService: QuoteManagerService,
    private readonly dispatcherService: DispatcherService,
    private readonly driverService: DriverService,
    @Inject(forwardRef(() => CustomerService))
    private readonly customerService: CustomerService,
  ) {}

  /**
   * Notify quote managers in region when new shipment is created
   */
  async notifyQuoteManagersOnShipmentCreation(
    shipmentId: number,
  ): Promise<void> {
    try {
      const shipment = await this.shipmentService.findOne(shipmentId);
      if (!shipment) {
        throw new NotFoundException(`Shipment with ID ${shipmentId} not found`);
      }

      const quoteManagers = await this.getQuoteManagersInRegion(
        shipment.pickup_country_id,
      );
      if (quoteManagers.length === 0) {
        this.logger.warn(
          `No quote managers found in region ${shipment.pickup_country_id}`,
        );
        return;
      }

      const notification: ShipmentEmailNotificationDto = {
        shipmentId,
        recipients: quoteManagers,
        templateName: 'quote-managers-notification',
        subject: `New Shipment Created - Reference: ${shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipment.reference_number || 'N/A',
          pickupLocation: shipment.pickup_location || 'N/A',
          dropOffLocation: shipment.drop_off_location || 'N/A',
          totalWeight: shipment.total_weight || 'N/A',
          totalVolume: shipment.total_volume || 'N/A',
          customerName: shipment.customer?.user?.full_name || 'N/A',
          pickupDate: shipment.pickup_date
            ? new Date(shipment.pickup_date).toLocaleDateString()
            : 'N/A',
        },
      };

      await this.sendNotification(notification);
    } catch (error) {
      this.logger.error(
        `Failed to notify quote managers for shipment ${shipmentId}:`,
        error,
      );
      // Don't throw error to avoid breaking main workflow
    }
  }

  /**
   * Notify customer when quote manager accepts shipment
   */
  async notifyCustomerOnQuoteAcceptance(shipmentId: number): Promise<void> {
    try {
      const shipment = await this.shipmentService.findOne(shipmentId);
      if (!shipment) {
        throw new NotFoundException(`Shipment with ID ${shipmentId} not found`);
      }

      const customer = await this.getCustomerDetails(shipment.customer_id);
      if (!customer) {
        this.logger.warn(`Customer not found for shipment ${shipmentId}`);
        return;
      }

      const notification: ShipmentEmailNotificationDto = {
        shipmentId,
        recipients: [customer],
        templateName: 'quote-manager-acceptance',
        subject: `Shipment Quote Accepted - Reference: ${shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipment.reference_number || 'N/A',
          quoteAmount: shipment.quote_amount
            ? `$${shipment.quote_amount}`
            : 'N/A',
          pickupLocation: shipment.pickup_location || 'N/A',
          dropOffLocation: shipment.drop_off_location || 'N/A',
          estimatedDelivery: 'N/A', // Shipment entity doesn't have estimated_delivery_date
          totalWeight: shipment.total_weight || 'N/A',
          totalVolume: shipment.total_volume || 'N/A',
        },
      };

      await this.sendNotification(notification);
    } catch (error) {
      this.logger.error(
        `Failed to notify customer for shipment ${shipmentId}:`,
        error,
      );
    }
  }

  /**
   * Notify dispatcher and customer when dispatcher is assigned
   */
  async notifyDispatcherAndCustomerOnAssignment(
    shipmentOrderId: number,
  ): Promise<void> {
    try {
      this.logger.log(
        `🚀 Starting dispatcher assignment notification for shipment order ${shipmentOrderId}`,
      );

      const shipmentOrder =
        await this.shipmentOrderService.findOne(shipmentOrderId);
      if (!shipmentOrder) {
        throw new NotFoundException(
          `Shipment order with ID ${shipmentOrderId} not found`,
        );
      }

      this.logger.log(`✅ Found shipment order: ${shipmentOrder.id}`);
      this.logger.log(
        `📋 Order details - dispatcher_id: ${shipmentOrder.dispatcher_id}, customer_id: ${shipmentOrder.shipment?.customer_id}`,
      );

      // Get dispatcher details through dispatcher service to get the user_id
      let dispatcher: EmailRecipientDto | null = null;
      if (shipmentOrder.dispatcher_id) {
        try {
          const dispatcherRecord = await this.dispatcherService.findOne(
            shipmentOrder.dispatcher_id,
          );
          if (dispatcherRecord && dispatcherRecord.user) {
            dispatcher = {
              email: dispatcherRecord.user.email,
              name: dispatcherRecord.user.full_name,
              role: 'dispatcher',
              userId: dispatcherRecord.user.id,
            };
            this.logger.log(
              `✅ Found dispatcher: ${dispatcher.email} (${dispatcher.name})`,
            );
          }
        } catch (error) {
          this.logger.error(
            `Failed to get dispatcher details for ID ${shipmentOrder.dispatcher_id}:`,
            error,
          );
        }
      }

      // Get customer details through customer service to get the user_id
      let customer: EmailRecipientDto | null = null;
      if (shipmentOrder.shipment?.customer_id) {
        try {
          this.logger.log(`🔍 Debugging customer retrieval:`);
          this.logger.log(
            `   - Shipment customer_id: ${shipmentOrder.shipment.customer_id}`,
          );
          this.logger.log(`   - Shipment ID: ${shipmentOrder.shipment.id}`);

          // Get the customer record directly using CustomerService
          const customerRecord = await this.customerService.findOne(
            shipmentOrder.shipment.customer_id,
          );
          this.logger.log(
            `   - Customer record found: ${customerRecord ? 'Yes' : 'No'}`,
          );

          if (customerRecord && customerRecord.user) {
            this.logger.log(
              `   - Customer ID from record: ${customerRecord.id}`,
            );
            this.logger.log(`   - Customer user_id: ${customerRecord.user_id}`);
            this.logger.log(
              `   - Customer company_name: ${customerRecord.company_name || 'N/A'}`,
            );
            this.logger.log(`   - User email: ${customerRecord.user.email}`);
            this.logger.log(`   - User name: ${customerRecord.user.full_name}`);

            customer = {
              email: customerRecord.user.email,
              name: customerRecord.user.full_name,
              role: 'customer',
              userId: customerRecord.user.id,
            };
            this.logger.log(
              `✅ Found customer: ${customer.email} (${customer.name})`,
            );
          } else {
            this.logger.log(
              `⚠️ Customer record found but user relationship not loaded`,
            );
          }
        } catch (error) {
          this.logger.error(
            `Failed to get customer details for ID ${shipmentOrder.shipment.customer_id}:`,
            error,
          );
        }
      }

      this.logger.log(
        `👤 User retrieval - Dispatcher: ${dispatcher ? '✅ Found' : '❌ Not found'}, Customer: ${customer ? '✅ Found' : '❌ Not found'}`,
      );

      if (!dispatcher || !customer) {
        this.logger.warn(
          `⚠️ Dispatcher or customer not found for shipment order ${shipmentOrderId}`,
        );
        this.logger.warn(
          `Dispatcher: ${dispatcher ? 'Found' : 'Not found'}, Customer: ${customer ? 'Found' : 'Not found'}`,
        );
        return;
      }

      this.logger.log(`📧 Preparing email notification for:`);
      this.logger.log(
        `   - Dispatcher: ${dispatcher.email} (${dispatcher.name})`,
      );
      this.logger.log(`   - Customer: ${customer.email} (${customer.name})`);

      // Send notification to dispatcher
      const dispatcherNotification: ShipmentEmailNotificationDto = {
        shipmentId: shipmentOrder.shipment.id,
        recipients: [dispatcher],
        templateName: 'dispatcher-assignment',
        subject: `New Shipment Assigned - Reference: ${shipmentOrder.shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipmentOrder.shipment.reference_number || 'N/A',
          pickupLocation: shipmentOrder.shipment.pickup_location || 'N/A',
          dropOffLocation: shipmentOrder.shipment.drop_off_location || 'N/A',
          dispatcherName: dispatcher.name,
          customerName: customer.name,
          estimatedDelivery: shipmentOrder.estimated_delivery_date
            ? new Date(
                shipmentOrder.estimated_delivery_date,
              ).toLocaleDateString()
            : 'N/A',
          dispatchedDate: shipmentOrder.dispatched_date
            ? new Date(shipmentOrder.dispatched_date).toLocaleDateString()
            : 'N/A',
        },
      };

      // Send notification to customer
      const customerNotification: ShipmentEmailNotificationDto = {
        shipmentId: shipmentOrder.shipment.id,
        recipients: [customer],
        templateName: 'customer-dispatcher-assignment',
        subject: `Dispatcher Assigned to Your Shipment - Reference: ${shipmentOrder.shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipmentOrder.shipment.reference_number || 'N/A',
          pickupLocation: shipmentOrder.shipment.pickup_location || 'N/A',
          dropOffLocation: shipmentOrder.shipment.drop_off_location || 'N/A',
          dispatcherName: dispatcher.name,
          customerName: customer.name,
          estimatedDelivery: shipmentOrder.estimated_delivery_date
            ? new Date(
                shipmentOrder.estimated_delivery_date,
              ).toLocaleDateString()
            : 'N/A',
          dispatchedDate: shipmentOrder.dispatched_date
            ? new Date(shipmentOrder.dispatched_date).toLocaleDateString()
            : 'N/A',
        },
      };

      this.logger.log(
        `📝 Dispatcher notification prepared with context: ${JSON.stringify(dispatcherNotification.context)}`,
      );
      this.logger.log(
        `📝 Customer notification prepared with context: ${JSON.stringify(customerNotification.context)}`,
      );
      this.logger.log(`📤 Sending notifications...`);

      // Send both notifications
      await Promise.all([
        this.sendNotification(dispatcherNotification),
        this.sendNotification(customerNotification),
      ]);

      this.logger.log(
        `✅ Successfully sent dispatcher assignment notification for shipment order ${shipmentOrderId}`,
      );
    } catch (error) {
      this.logger.error(
        `❌ Failed to notify dispatcher and customer for shipment order ${shipmentOrderId}:`,
        error,
      );
      this.logger.error(`Error stack: ${error.stack}`);
    }
  }

  /**
   * Notify W2 driver when shipment is assigned to them
   */
  async notifyW2DriverOnAssignment(shipmentOrderId: number): Promise<void> {
    try {
      const shipmentOrder =
        await this.shipmentOrderService.findOne(shipmentOrderId);

      if (!shipmentOrder) {
        throw new NotFoundException(
          `Shipment order with ID ${shipmentOrderId} not found`,
        );
      }

      // Check if driver is assigned
      if (!shipmentOrder.driver_id) {
        return;
      }

      // Get driver details to check if it's a W2 driver
      const driver = await this.getUserDetails(shipmentOrder.driver.user_id);
      if (!driver) {
        this.logger.warn(`Driver not found for ID ${shipmentOrder.driver_id}`);
        return;
      }

      // Get shipment details for context
      const shipment = shipmentOrder.shipment;
      if (!shipment) {
        this.logger.warn(
          `Shipment not found for shipment order ${shipmentOrderId}`,
        );
        return;
      }

      const notification: ShipmentEmailNotificationDto = {
        shipmentId: shipment.id,
        recipients: [driver],
        templateName: 'w2-driver-assignment',
        subject: `New Shipment Assigned - Reference: ${shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipment.reference_number || 'N/A',
          driverName: driver.name,
          pickupLocation: shipment.pickup_location || 'N/A',
          dropOffLocation: shipment.drop_off_location || 'N/A',
          estimatedDelivery: shipmentOrder.estimated_delivery_date
            ? new Date(
                shipmentOrder.estimated_delivery_date,
              ).toLocaleDateString()
            : 'N/A',
          dispatchedDate: shipmentOrder.dispatched_date
            ? new Date(shipmentOrder.dispatched_date).toLocaleDateString()
            : 'N/A',
          totalWeight: shipment.total_weight || 'N/A',
          totalVolume: shipment.total_volume || 'N/A',
          totalPieces: shipment.total_pieces || 'N/A',
          modeOfTransport: shipmentOrder.mode_of_transport || 'N/A',
        },
      };

      await this.sendNotification(notification);
    } catch (error) {
      this.logger.error(`Error stack: ${error.stack}`);
    }
  }

  /**
   * Notify when W2 driver starts shipment
   */
  async notifyOnW2DriverStart(shipmentId: number): Promise<void> {
    try {
      const shipmentOrder = await this.shipmentOrderService.findOne(shipmentId);
      if (!shipmentOrder) {
        throw new NotFoundException(
          `Shipment order with ID ${shipmentId} not found`,
        );
      }

      const driver = await this.getUserDetails(shipmentOrder.driver_id);
      const customer = await this.getCustomerDetails(
        shipmentOrder.shipment.customer_id,
      );
      const dispatcher = await this.getUserDetails(shipmentOrder.dispatcher_id);
      const quoteManager = await this.getQuoteManagerDetails(
        shipmentOrder.shipment.quotation_manager_id,
      );

      if (!driver || !customer || !dispatcher || !quoteManager) {
        this.logger.warn(
          `Required users not found for W2 driver start notification for shipment ${shipmentId}`,
        );
        return;
      }

      const notification: ShipmentEmailNotificationDto = {
        shipmentId,
        recipients: [customer, dispatcher, quoteManager],
        templateName: 'w2-driver-start',
        subject: `Shipment Started - Reference: ${shipmentOrder.shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipmentOrder.shipment.reference_number || 'N/A',
          driverName: driver.name,
          driverPhone: 'N/A', // Phone not available in EmailRecipientDto
          estimatedDelivery: shipmentOrder.estimated_delivery_date
            ? new Date(
                shipmentOrder.estimated_delivery_date,
              ).toLocaleDateString()
            : 'N/A',
          pickupLocation: shipmentOrder.shipment.pickup_location || 'N/A',
          dropOffLocation: shipmentOrder.shipment.drop_off_location || 'N/A',
          startDate: new Date().toLocaleDateString(),
        },
      };

      await this.sendNotification(notification);
    } catch (error) {
      this.logger.error(
        `Failed to notify on W2 driver start for shipment ${shipmentId}:`,
        error,
      );
    }
  }

  /**
   * Notify when Cervello partner accepts/rejects shipment
   */
  async notifyOnCervelloPartnerAcceptReject(
    shipmentId: number,
    isAccepted: boolean,
    reason?: string,
  ): Promise<void> {
    try {
      const shipmentOrder = await this.shipmentOrderService.findOne(shipmentId);
      if (!shipmentOrder) {
        throw new NotFoundException(
          `Shipment order with ID ${shipmentId} not found`,
        );
      }

      const dispatcher = await this.getUserDetails(shipmentOrder.dispatcher_id);
      if (!dispatcher) {
        this.logger.warn(
          `Dispatcher not found for shipment order ${shipmentId}`,
        );
        return;
      }

      const notification: ShipmentEmailNotificationDto = {
        shipmentId,
        recipients: [dispatcher],
        templateName: 'cervello-partner-accept-reject',
        subject: `Shipment Assignment Response - Reference: ${shipmentOrder.shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipmentOrder.shipment.reference_number || 'N/A',
          isAccepted,
          reason: reason || 'No reason provided',
          partnerName: shipmentOrder.assignee?.user?.full_name || 'N/A',
          responseDate: new Date().toLocaleDateString(),
        },
      };

      await this.sendNotification(notification);
    } catch (error) {
      this.logger.error(
        `Failed to notify on Cervello partner response for shipment ${shipmentId}:`,
        error,
      );
    }
  }

  /**
   * Notify when shipment is in transit
   */
  async notifyOnShipmentInTransit(shipmentId: number): Promise<void> {
    try {
      const shipmentOrder = await this.shipmentOrderService.findOne(shipmentId);
      if (!shipmentOrder) {
        throw new NotFoundException(
          `Shipment order with ID ${shipmentId} not found`,
        );
      }

      const customer = await this.getCustomerDetails(
        shipmentOrder.shipment.customer_id,
      );
      const dispatcher = await this.getUserDetails(shipmentOrder.dispatcher_id);
      const quoteManager = await this.getQuoteManagerDetails(
        shipmentOrder.shipment.quotation_manager_id,
      );

      if (!customer || !dispatcher || !quoteManager) {
        this.logger.warn(
          `Required users not found for in-transit notification for shipment ${shipmentId}`,
        );
        return;
      }

      const notification: ShipmentEmailNotificationDto = {
        shipmentId,
        recipients: [customer, dispatcher, quoteManager],
        templateName: 'shipment-in-transit',
        subject: `Shipment In Transit - Reference: ${shipmentOrder.shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipmentOrder.shipment.reference_number || 'N/A',
          currentLocation: 'In Transit',
          estimatedDelivery: shipmentOrder.estimated_delivery_date
            ? new Date(
                shipmentOrder.estimated_delivery_date,
              ).toLocaleDateString()
            : 'N/A',
          driverName:
            shipmentOrder.driver?.user?.full_name ||
            shipmentOrder.assignee?.user?.full_name ||
            'N/A',
          transitDate: new Date().toLocaleDateString(),
        },
      };

      await this.sendNotification(notification);
    } catch (error) {
      this.logger.error(
        `Failed to notify on shipment in transit for shipment ${shipmentId}:`,
        error,
      );
    }
  }

  /**
   * Notify when shipment is delivered
   */
  async notifyOnShipmentDelivered(shipmentId: number): Promise<void> {
    try {
      const shipmentOrder = await this.shipmentOrderService.findOne(shipmentId);
      if (!shipmentOrder) {
        throw new NotFoundException(
          `Shipment order with ID ${shipmentId} not found`,
        );
      }

      const customer = await this.getCustomerDetails(
        shipmentOrder.shipment.customer_id,
      );
      const dispatcher = await this.getUserDetails(shipmentOrder.dispatcher_id);
      const quoteManager = await this.getQuoteManagerDetails(
        shipmentOrder.shipment.quotation_manager_id,
      );

      if (!customer || !dispatcher || !quoteManager) {
        this.logger.warn(
          `Required users not found for delivery notification for shipment ${shipmentId}`,
        );
        return;
      }

      const notification: ShipmentEmailNotificationDto = {
        shipmentId,
        recipients: [customer, dispatcher, quoteManager],
        templateName: 'shipment-delivered',
        subject: `Shipment Delivered - Reference: ${shipmentOrder.shipment.reference_number || 'N/A'}`,
        context: {
          referenceNumber: shipmentOrder.shipment.reference_number || 'N/A',
          deliveryDate: new Date().toLocaleDateString(),
          receiptNumber: shipmentOrder.receipt || 'N/A',
          driverName:
            shipmentOrder.driver?.user?.full_name ||
            shipmentOrder.assignee?.user?.full_name ||
            'N/A',
          actualDeliveryDate: new Date().toLocaleDateString(),
        },
      };

      await this.sendNotification(notification);
    } catch (error) {
      this.logger.error(
        `Failed to notify on shipment delivered for shipment ${shipmentId}:`,
        error,
      );
    }
  }

  /**
   * Send notification using template and mailer
   */
  private async sendNotification(
    notification: ShipmentEmailNotificationDto,
  ): Promise<void> {
    try {
      const htmlContent = EmailTemplateHelper.getMainTemplate(
        notification.templateName,
        notification.context,
      );

      const recipientEmails = notification.recipients.map(
        (recipient) => recipient.email,
      );

      await this.mailerUtil.sendShipmentNotification(
        recipientEmails,
        notification.subject,
        htmlContent,
      );

      this.logger.log(
        `Email notification sent for shipment ${notification.shipmentId} to ${recipientEmails.length} recipients`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send email notification for shipment ${notification.shipmentId}:`,
        error,
      );
    }
  }

  /**
   * Get quote managers in specific region
   */
  private async getQuoteManagersInRegion(
    regionId: number,
  ): Promise<EmailRecipientDto[]> {
    try {
      // For now, get all quote managers regardless of region
      // TODO: Implement proper region-based filtering later
      const quoteManagers =
        await this.quoteManagerService.getAllQuoteManagers();

      return quoteManagers
        .filter((qm) => qm.user && qm.user.email) // Only include those with valid user data
        .map((qm) => ({
          email: qm.user.email,
          name: qm.user.full_name || 'Quote Manager',
          role: 'quote_manager',
          userId: qm.user.id,
        }));
    } catch (error) {
      this.logger.error(
        `Failed to get quote managers for region ${regionId}:`,
        error,
      );
      return [];
    }
  }

  /**
   * Get customer details
   */
  private async getCustomerDetails(
    customerId: number,
  ): Promise<EmailRecipientDto | null> {
    try {
      const customer = await this.userService.findOne(customerId);
      if (!customer) return null;

      return {
        email: customer.email,
        name: customer.full_name,
        role: 'customer',
        userId: customer.id,
      };
    } catch (error) {
      this.logger.error(
        `Failed to get customer details for ID ${customerId}:`,
        error,
      );
      return null;
    }
  }

  /**
   * Get user details
   */
  private async getUserDetails(
    userId: number,
  ): Promise<EmailRecipientDto | null> {
    try {
      const user = await this.userService.findOne(userId);
      if (!user) return null;

      return {
        email: user.email,
        name: user.full_name,
        role: user.role?.name || 'user',
        userId: user.id,
      };
    } catch (error) {
      this.logger.error(`Failed to get user details for ID ${userId}:`, error);
      return null;
    }
  }

  /**
   * Get quote manager details
   */
  private async getQuoteManagerDetails(
    quoteManagerId: number,
  ): Promise<EmailRecipientDto | null> {
    try {
      const quoteManager =
        await this.quoteManagerService.findOne(quoteManagerId);
      if (!quoteManager) return null;

      return {
        email: quoteManager.user.email,
        name: quoteManager.user.full_name,
        role: 'quote_manager',
        userId: quoteManager.user.id,
      };
    } catch (error) {
      this.logger.error(
        `Failed to get quote manager details for ID ${quoteManagerId}:`,
        error,
      );
      return null;
    }
  }
}
