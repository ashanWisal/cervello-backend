import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '@modules/user/entities/user.entity';

export enum NotificationType {
  // Customer Actions
  QUOTE_REQUEST_SUBMITTED = 'quote_request_submitted',
  QUOTE_APPROVED_BY_CUSTOMER = 'quote_approved_by_customer',
  QUOTE_REJECTED_BY_CUSTOMER = 'quote_rejected_by_customer',

  // Quote Manager Actions
  QUOTE_UNDER_REVIEW = 'quote_under_review',
  QUOTE_STATUS_UPDATED = 'quote_status_updated',
  QUOTE_ASSIGNED_TO_DISPATCHER = 'quote_assigned_to_dispatcher',
  CHAT_MESSAGE_FROM_CUSTOMER = 'chat_message_from_customer',
  CHAT_MESSAGE_FROM_QUOTE_MANAGER = 'chat_message_from_quote_manager',
  DOCUMENTS_UPLOADED_BY_DISPATCHER = 'documents_uploaded_by_dispatcher',

  // Dispatcher Actions
  DISPATCHER_QUOTE_ASSIGNMENT = 'dispatcher_quote_assignment',
  DRIVER_ASSIGNED_TO_LOAD = 'driver_assigned_to_load',
  CARGO_PICKED_UP = 'cargo_picked_up',
  DELIVERY_COMPLETED = 'delivery_completed',

  // Driver Actions
  DRIVER_ASSIGNMENT_RECEIVED = 'driver_assignment_received',

  // Customer Notifications
  DRIVER_ASSIGNED_TO_SHIPMENT = 'driver_assigned_to_shipment',
  SHIPMENT_IN_TRANSIT = 'shipment_in_transit',

  // HR Actions
  JOB_APPLICANT_STATUS_UPDATED = 'job_applicant_status_updated',
  EMPLOYEE_DETAILS_UPDATED = 'employee_details_updated',
  EMPLOYEE_HIRED = 'employee_hired',
  EMPLOYEE_TERMINATED = 'employee_terminated',
  JOB_APPLICATION_RECEIVED = 'job_application_received',
  INTERVIEW_SCHEDULED = 'interview_scheduled',
  APPLICANT_HIRED = 'applicant_hired',
  APPLICANT_REJECTED = 'applicant_rejected',

  // Admin Actions
  NEW_ADMIN_CREATED = 'new_admin_created',
  ADMIN_ROLE_UPDATED = 'admin_role_updated',
  SYSTEM_ALERT = 'system_alert',
  MONTHLY_REPORT_READY = 'monthly_report_ready',
  ADMIN_USER_CREATED = 'admin_user_created',
  ADMIN_USER_DEACTIVATED = 'admin_user_deactivated',

  // Super Admin Actions
  REGION_CREATED = 'region_created',
  ADMIN_ACCESS_GRANTED = 'admin_access_granted',
  SYSTEM_BACKUP_COMPLETED = 'system_backup_completed',
  HIGH_PRIORITY_ALERT = 'high_priority_alert',
  COMPLIANCE_ISSUE_DETECTED = 'compliance_issue_detected',
  REVENUE_MILESTONE_REACHED = 'revenue_milestone_reached',

  // Cross-Role Communication
  ROLE_PERMISSION_CHANGED = 'role_permission_changed',
  USER_SECURITY_ALERT = 'user_security_alert',
  SYSTEM_MAINTENANCE_SCHEDULED = 'system_maintenance_scheduled',
  POLICY_UPDATE_PUBLISHED = 'policy_update_published',
  TRAINING_REQUIRED = 'training_required',
  PERFORMANCE_REVIEW_DUE = 'performance_review_due',
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({
    type: 'enum',
    enum: NotificationPriority,
    default: NotificationPriority.MEDIUM,
  })
  priority: NotificationPriority;

  @Column({ type: 'boolean', default: false })
  is_read: boolean;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  // User who should receive this notification
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'recipient_id' })
  recipient: User;

  @Column({ name: 'recipient_id' })
  recipient_id: number;

  // User who triggered this notification (optional)
  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @Column({ name: 'sender_id', nullable: true })
  sender_id: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  action_url: string;

  @Column({ type: 'datetime', nullable: true })
  expires_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
