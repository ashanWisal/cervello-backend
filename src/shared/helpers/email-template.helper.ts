import { Logger } from '@nestjs/common';

export class EmailTemplateHelper {
  private static readonly logger = new Logger(EmailTemplateHelper.name);

  /**
   * Main email template with dynamic content based on email type
   */
  static getMainTemplate(
    emailType: string,
    context: Record<string, any>,
  ): string {
    try {
      const emailContent = this.getEmailContentByType(emailType, context);
      return this.renderMainTemplate(emailContent);
    } catch (error) {
      this.logger.error(`Error rendering template for ${emailType}:`, error);
      return this.getFallbackTemplate();
    }
  }

  /**
   * Get email content based on email type
   */
  private static getEmailContentByType(
    emailType: string,
    context: Record<string, any>,
  ): EmailContent {
    switch (emailType) {
      case 'quote-managers-notification':
        return {
          title: 'New Shipment Created',
          subtitle: 'Shipment Details',
          message:
            'A new shipment has been created and requires your attention. Please review and process accordingly.',
          fields: [
            'referenceNumber',
            'customerName',
            'pickupLocation',
            'dropOffLocation',
            'totalWeight',
            'totalVolume',
            'pickupDate',
          ],
          color: '#667eea',
          context,
        };

      case 'quote-manager-acceptance':
        return {
          title: 'Shipment Quote Accepted! 🎉',
          subtitle: 'Shipment Details',
          message:
            "Your shipment quote has been accepted! We're now processing your order and will assign a dispatcher soon.",
          fields: [
            'referenceNumber',
            'quoteAmount',
            'pickupLocation',
            'dropOffLocation',
            'estimatedDelivery',
            'totalWeight',
            'totalVolume',
          ],
          color: '#28a745',
          context,
        };

      case 'dispatcher-assignment':
        return {
          title: 'New Shipment Assigned',
          subtitle: 'Assignment Details',
          message:
            'You have been assigned a new shipment. Please review the details and begin coordination.',
          fields: [
            'referenceNumber',
            'dispatcherName',
            'customerName',
            'pickupLocation',
            'dropOffLocation',
            'estimatedDelivery',
            'dispatchedDate',
          ],
          color: '#667eea',
          context,
        };

      case 'customer-dispatcher-assignment':
        return {
          title: 'Dispatcher Assigned to Your Shipment',
          subtitle: 'Shipment Update',
          message:
            'Great news! A dispatcher has been assigned to your shipment. They will coordinate the pickup and delivery process.',
          fields: [
            'referenceNumber',
            'dispatcherName',
            'pickupLocation',
            'dropOffLocation',
            'estimatedDelivery',
            'dispatchedDate',
          ],
          color: '#667eea',
          context,
        };

      case 'w2-driver-start':
        return {
          title: 'Shipment Started! 🚛',
          subtitle: 'Shipment Status Update',
          message:
            'Your shipment is now in progress! The driver has started the journey.',
          fields: [
            'referenceNumber',
            'driverName',
            'startDate',
            'pickupLocation',
            'dropOffLocation',
            'estimatedDelivery',
          ],
          color: '#28a745',
          context,
        };

      case 'cervello-partner-accept-reject':
        return {
          title: 'Shipment Assignment Response',
          subtitle: 'Partner Response',
          message:
            'A Cervello partner has responded to the shipment assignment. Please review the details above.',
          fields: ['referenceNumber', 'partnerName', 'responseDate'],
          color: '#667eea',
          context,
          customFields: [
            {
              label: 'Status',
              value: context.isAccepted ? 'Accepted' : 'Rejected',
              type: 'badge',
              badgeClass: context.isAccepted ? 'success' : 'warning',
            },
            ...(context.reason
              ? [
                  {
                    label: 'Reason',
                    value: context.reason,
                    type: 'text' as const,
                  },
                ]
              : []),
          ],
        };

      case 'shipment-in-transit':
        return {
          title: 'Shipment In Transit 🚚',
          subtitle: 'Current Status',
          message:
            'Your shipment is currently in transit and making its way to the destination!',
          fields: [
            'referenceNumber',
            'currentLocation',
            'driverName',
            'estimatedDelivery',
            'transitDate',
          ],
          color: '#ffc107',
          context,
        };

      case 'shipment-delivered':
        return {
          title: 'Shipment Delivered! 🎉',
          subtitle: 'Delivery Confirmation',
          message:
            'Congratulations! Your shipment has been successfully delivered.',
          fields: [
            'referenceNumber',
            'deliveryDate',
            'receiptNumber',
            'driverName',
            'actualDeliveryDate',
          ],
          color: '#28a745',
          context,
        };

      case 'w2-driver-assignment':
        return {
          title: 'New Shipment Assigned',
          subtitle: 'Assignment Details',
          message:
            'You have been assigned a new shipment. Please review the details and prepare for pickup.',
          fields: [
            'referenceNumber',
            'driverName',
            'pickupLocation',
            'dropOffLocation',
            'estimatedDelivery',
            'dispatchedDate',
            'totalWeight',
            'totalVolume',
            'totalPieces',
            'modeOfTransport',
          ],
          color: '#667eea',
          context,
        };

      case 'interview-scheduling':
        return {
          title: 'Interview Invitation - Cervello Global',
          subtitle: 'Interview Details',
          message:
            'We are pleased to invite you for an interview. Please find the essential details below.',
          fields: [
            'candidateName',
            'candidateEmail',
            'candidatePhone',
            'jobTitle',
            'jobDescription',
            'interviewDate',
            'interviewTime',
            'companyName',
            'hrContactEmail',
            'hrContactPhone',
          ],
          color: '#667eea',
          context,
          customFields: context.notes
            ? [
                {
                  label: 'Additional Notes',
                  value: context.notes,
                  type: 'text' as const,
                },
              ]
            : [],
        };

      case 'applicant-hired':
        return {
          title: 'Congratulations! You Have Been Hired! 🎉',
          subtitle: 'Hiring Confirmation',
          message:
            'We are thrilled to inform you that you have been selected for this position. Welcome to our team!',
          fields: [
            'candidateName',
            'candidateEmail',
            'candidatePhone',
            'jobTitle',
            'jobDescription',
            'hireDate',
          ],
          color: '#28a745',
          context,
          customFields: [
            {
              label: 'Status',
              value: 'Hired',
              type: 'badge',
              badgeClass: 'success',
            },
          ],
        };

      case 'driver-registration':
        return {
          title: 'Welcome to STRATUM-X - Driver Registration',
          subtitle: 'Registration Confirmation',
          message:
            'Your driver account has been successfully created. Welcome to our platform!',
          fields: [
            'driverName',
            'driverEmail',
            'driverType',
            'registrationDate',
            'companyName',
          ],
          color: '#667eea',
          context,
          customFields: [
            {
              label: 'Status',
              value: 'Registered',
              type: 'badge',
              badgeClass: 'success',
            },
          ],
        };

      default:
        this.logger.warn(`Unknown email type: ${emailType}`);
        return {
          title: 'Shipment Notification',
          subtitle: 'Shipment Details',
          message:
            'This is a fallback email template. Please check the system for the proper template.',
          fields: [],
          color: '#667eea',
          context,
        };
    }
  }

  /**
   * Render the main template with email content
   */
  private static renderMainTemplate(content: EmailContent): string {
    const fieldRows = this.renderFieldRows(content.fields, content.context);
    const customFieldRows = content.customFields
      ? this.renderCustomFieldRows(content.customFields)
      : '';

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Cervello Shipment Notification</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background-color: white; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; font-weight: 300; }
          .content { padding: 30px; }
          .info-row { display: flex; justify-content: space-between; margin: 15px 0; padding: 10px; background-color: #f8f9fa; border-radius: 5px; }
          .info-label { font-weight: bold; color: #495057; }
          .info-value { color: #6c757d; }
          .highlight { background-color: #e3f2fd; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #2196f3; }
          .footer { background-color: #f8f9fa; padding: 20px; text-align: center; color: #6c757d; border-radius: 0 0 10px 10px; }
          .status-badge { display: inline-block; padding: 5px 15px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
          .status-success { background-color: #d4edda; color: #155724; }
          .status-warning { background-color: #fff3cd; color: #856404; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚛 Cervello Logistics</h1>
          </div>
          <div class="content">
            <h2 style="color: ${content.color}; margin-bottom: 20px;">${content.title}</h2>
            
            <div class="highlight">
              <h3 style="margin-top: 0; color: #2196f3;">${content.subtitle}</h3>
              ${fieldRows}
              ${customFieldRows}
            </div>
            
            <p style="color: #6c757d;">${content.message}</p>
          </div>
          <div class="footer">
            <p>Thank you for choosing Cervello Logistics</p>
            <p>For support, contact us at support@cervello.com</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Render field rows from context
   */
  private static renderFieldRows(
    fields: string[],
    context: Record<string, any>,
  ): string {
    return fields
      .map((field) => {
        const value = this.getFieldValue(field, context);
        if (value && value !== 'N/A') {
          const label = this.formatFieldLabel(field);
          return `
            <div class="info-row">
              <span class="info-label">${label}:</span>
              <span class="info-value">${value}</span>
            </div>
          `;
        }
        return '';
      })
      .join('');
  }

  /**
   * Render custom field rows
   */
  private static renderCustomFieldRows(customFields: CustomField[]): string {
    return customFields
      .map((field) => {
        if (field.type === 'badge') {
          return `
            <div class="info-row">
              <span class="info-label">${field.label}:</span>
              <span class="info-value">
                <span class="status-badge status-${field.badgeClass}">${field.value}</span>
              </span>
            </div>
          `;
        } else {
          return `
            <div class="info-row">
              <span class="info-label">${field.label}:</span>
              <span class="info-value">${field.value}</span>
            </div>
          `;
        }
      })
      .join('');
  }

  /**
   * Get field value from context
   */
  private static getFieldValue(
    field: string,
    context: Record<string, any>,
  ): string {
    return context[field] || 'N/A';
  }

  /**
   * Format field label for display
   */
  private static formatFieldLabel(field: string): string {
    return field
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase());
  }

  /**
   * Fallback template
   */
  private static getFallbackTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4; }
          .container { max-width: 600px; margin: auto; background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center; }
          .content { padding: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚛 Cervello Logistics</h1>
          </div>
          <div class="content">
            <h2>Shipment Notification</h2>
            <p>This is a fallback email template. Please check the system for the proper template.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Legacy method for backward compatibility
   * @deprecated Use getMainTemplate instead
   */
  static async renderTemplate(
    templateName: string,
    context: Record<string, any>,
  ): Promise<string> {
    this.logger.warn(
      'renderTemplate is deprecated. Use getMainTemplate instead.',
    );
    return this.getMainTemplate(templateName, context);
  }
}

// Types for better structure
interface EmailContent {
  title: string;
  subtitle: string;
  message: string;
  fields: string[];
  color: string;
  context: Record<string, any>;
  customFields?: CustomField[];
}

interface CustomField {
  label: string;
  value: string;
  type: 'text' | 'badge';
  badgeClass?: 'success' | 'warning';
}
