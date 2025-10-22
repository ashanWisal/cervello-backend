import {
  NotificationType,
  NotificationPriority,
} from './entities/notification.entity';

export class NotificationHelper {
  // Generate notification content based on your requirements
  static generateNotificationContent(
    type: NotificationType,
    data: Record<string, any>,
  ): {
    title: string;
    message: string;
    priority: NotificationPriority;
    action_url?: string;
  } {
    switch (type) {
      // Customer Actions
      case NotificationType.QUOTE_REQUEST_SUBMITTED:
        return {
          title: 'New Quote Request',
          message: `A new quote request has been received from ${data.customerName}`,
          priority: NotificationPriority.HIGH,
          action_url: `/quote-manager/quotes/${data.quoteId}`,
        };

      case NotificationType.QUOTE_APPROVED_BY_CUSTOMER:
        return {
          title: 'Quote Approved',
          message: `The customer has approved the quote`,
          priority: NotificationPriority.HIGH,
          action_url: `/quote-manager/quotes/${data.quoteId}`,
        };

      case NotificationType.QUOTE_REJECTED_BY_CUSTOMER:
        return {
          title: 'Quote Rejected',
          message: `The customer has rejected the quote`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/quote-manager/quotes/${data.quoteId}`,
        };

      // Quote Manager Actions
      case NotificationType.QUOTE_UNDER_REVIEW:
        return {
          title: 'Quote Under Review',
          message: `Your request-${data.quoteId} is under review`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/customer/quotes/${data.quoteId}`,
        };

      case NotificationType.QUOTE_STATUS_UPDATED:
        return {
          title: 'Quote Status Updated',
          message: `The status of your quote has been updated`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/customer/quotes/${data.quoteId}`,
        };

      case NotificationType.QUOTE_ASSIGNED_TO_DISPATCHER:
        return {
          title: 'New Assignment',
          message: `A new assignment has been received from ${data.quoteManagerName}`,
          priority: NotificationPriority.HIGH,
          action_url: `/dispatcher/assignments/${data.quoteId}`,
        };

      case NotificationType.CHAT_MESSAGE_FROM_CUSTOMER:
        return {
          title: 'New Message',
          message: `New chat message received from the customer`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/quote-manager/chat/${data.chatId}`,
        };

      case NotificationType.CHAT_MESSAGE_FROM_QUOTE_MANAGER:
        return {
          title: 'New Message',
          message: `New chat message received from ${data.quoteManagerName}`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/customer/chat/${data.chatId}`,
        };

      case NotificationType.DOCUMENTS_UPLOADED_BY_DISPATCHER:
        return {
          title: 'Documents Uploaded',
          message: `The required documents (POD, release note, signed transportation instruction) have been uploaded`,
          priority: NotificationPriority.HIGH,
          action_url: `/quote-manager/shipments/${data.shipmentId}/documents`,
        };

      // Dispatcher Actions
      case NotificationType.DISPATCHER_QUOTE_ASSIGNMENT:
        return {
          title: 'Quote Assignment',
          message: `You have a new quote assignment from ${data.quoteManagerName}`,
          priority: NotificationPriority.HIGH,
          action_url: `/dispatcher/assignments/${data.quoteId}`,
        };

      case NotificationType.DRIVER_ASSIGNED_TO_LOAD:
        return {
          title: 'New Load Assignment',
          message: `You have been assigned a new load`,
          priority: NotificationPriority.HIGH,
          action_url: `/driver/loads/${data.loadId}`,
        };

      case NotificationType.CARGO_PICKED_UP:
        return {
          title: 'Cargo Picked Up',
          message: `The cargo has been picked up`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/dispatcher/loads/${data.loadId}`,
        };

      case NotificationType.DELIVERY_COMPLETED:
        return {
          title: 'Delivery Completed',
          message: `The delivery has been completed. The POD has been uploaded`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/dispatcher/loads/${data.loadId}`,
        };

      // Driver Actions
      case NotificationType.DRIVER_ASSIGNMENT_RECEIVED:
        return {
          title: 'New Assignment',
          message: `A new pickup/delivery assignment has been received`,
          priority: NotificationPriority.HIGH,
          action_url: `/driver/assignments/${data.assignmentId}`,
        };

      // Customer Notifications
      case NotificationType.DRIVER_ASSIGNED_TO_SHIPMENT:
        return {
          title: 'Driver Assigned',
          message: `A driver has been assigned to your shipment`,
          priority: NotificationPriority.HIGH,
          action_url: `/customer/shipments/${data.shipmentId}`,
        };

      case NotificationType.SHIPMENT_IN_TRANSIT:
        return {
          title: 'Shipment In Transit',
          message: `Your shipment is now in transit`,
          priority: NotificationPriority.HIGH,
          action_url: `/customer/shipments/${data.shipmentId}`,
        };

      // HR Actions
      case NotificationType.JOB_APPLICANT_STATUS_UPDATED:
        return {
          title: 'Job Applicant Status Updated',
          message: `Job applicant status has been updated to ${data.status}`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/admin/job-applicants/${data.applicantId}`,
        };

      case NotificationType.EMPLOYEE_DETAILS_UPDATED:
        return {
          title: 'Employee Details Updated',
          message: `An internal employee's details have been successfully updated (${data.action})`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/admin/employees/${data.employeeId}`,
        };

      // Additional HR Actions
      case NotificationType.EMPLOYEE_HIRED:
        return {
          title: 'New Employee Hired',
          message: `${data.employeeName} has been hired as ${data.role}`,
          priority: NotificationPriority.HIGH,
          action_url: `/admin/employees/${data.employeeId}`,
        };

      case NotificationType.EMPLOYEE_TERMINATED:
        return {
          title: 'Employee Terminated',
          message: `${data.employeeName} has been terminated`,
          priority: NotificationPriority.HIGH,
          action_url: `/admin/employees/${data.employeeId}`,
        };

      case NotificationType.JOB_APPLICATION_RECEIVED:
        return {
          title: 'New Job Application',
          message: `New job application received from ${data.applicantName} for ${data.jobTitle}`,
          priority: NotificationPriority.HIGH,
          action_url: `/hr/applications/${data.applicationId}`,
        };

      case NotificationType.INTERVIEW_SCHEDULED:
        return {
          title: 'Interview Scheduled',
          message: `Your interview has been scheduled for ${data.interviewDate}`,
          priority: NotificationPriority.HIGH,
          action_url: `/applicant/interviews/${data.interviewId}`,
        };

      case NotificationType.APPLICANT_HIRED:
        return {
          title: 'Application Approved',
          message: `Congratulations! You have been hired as ${data.position}`,
          priority: NotificationPriority.HIGH,
          action_url: `/applicant/onboarding`,
        };

      case NotificationType.APPLICANT_REJECTED:
        return {
          title: 'Application Update',
          message: `Thank you for your application. We have decided to move forward with other candidates`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/applicant/applications`,
        };

      // Admin Actions
      case NotificationType.NEW_ADMIN_CREATED:
        return {
          title: 'New Admin Created',
          message: `New admin user ${data.adminName} has been created`,
          priority: NotificationPriority.HIGH,
          action_url: `/super-admin/admins/${data.adminId}`,
        };

      case NotificationType.ADMIN_ROLE_UPDATED:
        return {
          title: 'Admin Role Updated',
          message: `Admin role permissions have been updated for ${data.adminName}`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/super-admin/admins/${data.adminId}`,
        };

      case NotificationType.SYSTEM_ALERT:
        return {
          title: 'System Alert',
          message: `${data.alertType}: ${data.alertMessage}`,
          priority: NotificationPriority.HIGH,
          action_url: `/admin/system/alerts`,
        };

      case NotificationType.MONTHLY_REPORT_READY:
        return {
          title: 'Monthly Report Ready',
          message: `Monthly report for ${data.month} is ready for review`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/admin/reports/monthly/${data.reportId}`,
        };

      case NotificationType.ADMIN_USER_CREATED:
        return {
          title: 'New User Created',
          message: `New ${data.userRole} user ${data.userName} has been created`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/admin/users/${data.userId}`,
        };

      case NotificationType.ADMIN_USER_DEACTIVATED:
        return {
          title: 'User Deactivated',
          message: `User ${data.userName} has been deactivated`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/admin/users/${data.userId}`,
        };

      // Super Admin Actions
      case NotificationType.REGION_CREATED:
        return {
          title: 'New Region Created',
          message: `New region ${data.regionName} has been created`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/super-admin/regions/${data.regionId}`,
        };

      case NotificationType.ADMIN_ACCESS_GRANTED:
        return {
          title: 'Admin Access Granted',
          message: `Admin access has been granted to ${data.adminName}`,
          priority: NotificationPriority.HIGH,
          action_url: `/super-admin/access-control`,
        };

      case NotificationType.SYSTEM_BACKUP_COMPLETED:
        return {
          title: 'System Backup Completed',
          message: `System backup completed successfully at ${data.backupTime}`,
          priority: NotificationPriority.LOW,
          action_url: `/super-admin/system/backups`,
        };

      case NotificationType.HIGH_PRIORITY_ALERT:
        return {
          title: 'High Priority Alert',
          message: `${data.alertTitle}: ${data.alertMessage}`,
          priority: NotificationPriority.URGENT,
          action_url: `/super-admin/alerts/${data.alertId}`,
        };

      case NotificationType.COMPLIANCE_ISSUE_DETECTED:
        return {
          title: 'Compliance Issue Detected',
          message: `Compliance issue detected: ${data.issueDescription}`,
          priority: NotificationPriority.URGENT,
          action_url: `/super-admin/compliance/issues/${data.issueId}`,
        };

      case NotificationType.REVENUE_MILESTONE_REACHED:
        return {
          title: 'Revenue Milestone Reached',
          message: `Congratulations! Revenue milestone of ${data.milestone} reached`,
          priority: NotificationPriority.HIGH,
          action_url: `/super-admin/analytics/revenue`,
        };

      // Cross-Role Communication
      case NotificationType.ROLE_PERMISSION_CHANGED:
        return {
          title: 'Role Permissions Updated',
          message: `Your role permissions have been updated`,
          priority: NotificationPriority.HIGH,
          action_url: `/profile/permissions`,
        };

      case NotificationType.USER_SECURITY_ALERT:
        return {
          title: 'Security Alert',
          message: `Security alert: ${data.securityMessage}`,
          priority: NotificationPriority.URGENT,
          action_url: `/profile/security`,
        };

      case NotificationType.SYSTEM_MAINTENANCE_SCHEDULED:
        return {
          title: 'System Maintenance Scheduled',
          message: `System maintenance scheduled for ${data.maintenanceDate}`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/system/maintenance`,
        };

      case NotificationType.POLICY_UPDATE_PUBLISHED:
        return {
          title: 'Policy Update',
          message: `New policy update published: ${data.policyTitle}`,
          priority: NotificationPriority.MEDIUM,
          action_url: `/policies/${data.policyId}`,
        };

      case NotificationType.TRAINING_REQUIRED:
        return {
          title: 'Training Required',
          message: `Training required: ${data.trainingTitle}`,
          priority: NotificationPriority.HIGH,
          action_url: `/training/${data.trainingId}`,
        };

      case NotificationType.PERFORMANCE_REVIEW_DUE:
        return {
          title: 'Performance Review Due',
          message: `Your performance review is due by ${data.dueDate}`,
          priority: NotificationPriority.HIGH,
          action_url: `/hr/performance-reviews/${data.reviewId}`,
        };

      default:
        return {
          title: 'Notification',
          message: data.message || 'You have a new notification',
          priority: NotificationPriority.MEDIUM,
        };
    }
  }

  // Define role mappings for different notification types
  static getRoleTargets(type: NotificationType): string[] {
    switch (type) {
      case NotificationType.QUOTE_REQUEST_SUBMITTED:
        return ['quote_manager'];

      case NotificationType.QUOTE_APPROVED_BY_CUSTOMER:
      case NotificationType.QUOTE_REJECTED_BY_CUSTOMER:
        return ['quote_manager'];

      case NotificationType.QUOTE_UNDER_REVIEW:
      case NotificationType.QUOTE_STATUS_UPDATED:
        return ['customer'];

      case NotificationType.QUOTE_ASSIGNED_TO_DISPATCHER:
      case NotificationType.DISPATCHER_QUOTE_ASSIGNMENT:
        return ['dispatcher'];

      case NotificationType.CHAT_MESSAGE_FROM_CUSTOMER:
        return ['quote_manager'];

      case NotificationType.CHAT_MESSAGE_FROM_QUOTE_MANAGER:
        return ['customer'];

      case NotificationType.DOCUMENTS_UPLOADED_BY_DISPATCHER:
        return ['quote_manager'];

      case NotificationType.DRIVER_ASSIGNED_TO_LOAD:
      case NotificationType.DRIVER_ASSIGNMENT_RECEIVED:
        return ['driver'];

      case NotificationType.CARGO_PICKED_UP:
      case NotificationType.DELIVERY_COMPLETED:
        return ['dispatcher'];

      case NotificationType.DRIVER_ASSIGNED_TO_SHIPMENT:
      case NotificationType.SHIPMENT_IN_TRANSIT:
        return ['customer'];

      case NotificationType.JOB_APPLICANT_STATUS_UPDATED:
      case NotificationType.EMPLOYEE_DETAILS_UPDATED:
        return ['admin'];

      // Additional HR Actions
      case NotificationType.EMPLOYEE_HIRED:
      case NotificationType.EMPLOYEE_TERMINATED:
        return ['admin', 'hr'];

      case NotificationType.JOB_APPLICATION_RECEIVED:
        return ['hr'];

      case NotificationType.INTERVIEW_SCHEDULED:
      case NotificationType.APPLICANT_HIRED:
      case NotificationType.APPLICANT_REJECTED:
        return ['applicant']; // Target the applicant themselves

      // Admin Actions
      case NotificationType.NEW_ADMIN_CREATED:
      case NotificationType.ADMIN_ACCESS_GRANTED:
        return ['super_admin'];

      case NotificationType.ADMIN_ROLE_UPDATED:
        return ['admin']; // Target the admin whose role was updated

      case NotificationType.SYSTEM_ALERT:
      case NotificationType.MONTHLY_REPORT_READY:
        return ['admin', 'super_admin'];

      case NotificationType.ADMIN_USER_CREATED:
      case NotificationType.ADMIN_USER_DEACTIVATED:
        return ['admin'];

      // Super Admin Actions
      case NotificationType.REGION_CREATED:
      case NotificationType.SYSTEM_BACKUP_COMPLETED:
      case NotificationType.HIGH_PRIORITY_ALERT:
      case NotificationType.COMPLIANCE_ISSUE_DETECTED:
      case NotificationType.REVENUE_MILESTONE_REACHED:
        return ['super_admin'];

      // Cross-Role Communication (target all or specific roles)
      case NotificationType.ROLE_PERMISSION_CHANGED:
      case NotificationType.USER_SECURITY_ALERT:
        return ['user']; // Target specific user

      case NotificationType.SYSTEM_MAINTENANCE_SCHEDULED:
      case NotificationType.POLICY_UPDATE_PUBLISHED:
        return ['super_admin', 'admin', 'hr', 'quote_manager', 'dispatcher']; // All internal staff

      case NotificationType.TRAINING_REQUIRED:
        return ['hr', 'quote_manager', 'dispatcher', 'w2']; // All employees

      case NotificationType.PERFORMANCE_REVIEW_DUE:
        return ['user']; // Target specific employee

      default:
        return [];
    }
  }
}
