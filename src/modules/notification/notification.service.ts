import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@modules/user/entities/user.entity';
import {
  Notification,
  NotificationType,
  NotificationPriority,
} from './entities/notification.entity';

export interface CreateNotificationDto {
  type: NotificationType;
  message: string;
  recipient_id: number;
  sender_id?: number;
  priority?: NotificationPriority;
  metadata?: Record<string, any>;
  action_url?: string;
  expires_at?: Date;
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createNotification(data: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create({
      type: data.type,
      title: this.getNotificationTitle(data.type),
      message: data.message,
      recipient_id: data.recipient_id,
      sender_id: data.sender_id,
      priority: data.priority || NotificationPriority.MEDIUM,
      action_url: data.action_url || null,
      metadata: data.metadata || null,
      is_read: false,
      created_at: new Date(),
      updated_at: new Date(),
    });

    const savedNotification =
      await this.notificationRepository.save(notification);
    return savedNotification;
  }

  async createRoleBasedNotification(
    roleNames: string[],
    data: Omit<CreateNotificationDto, 'recipient_id'>,
  ): Promise<Notification[]> {
    const users = await this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('role.name IN (:...roleNames)', { roleNames })
      .andWhere('user.is_active = :isActive', { isActive: true })
      .getMany();

    if (users.length === 0) {
      return [];
    }

    const notifications = users.map((user) => {
      const notification = this.notificationRepository.create({
        ...data,
        title: this.getNotificationTitle(data.type),
        recipient_id: user.id,
        priority: data.priority || NotificationPriority.MEDIUM,
        is_read: false,
        created_at: new Date(),
        updated_at: new Date(),
      });
      return notification;
    });

    const savedNotifications =
      await this.notificationRepository.save(notifications);
    return savedNotifications;
  }

  async getNotifications(
    userId: number,
    page: number = 1,
    limit: number = 20,
    unreadOnly: boolean = false,
  ) {
    const queryBuilder = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.recipient_id = :userId', { userId })
      .orderBy('notification.created_at', 'DESC');

    if (unreadOnly) {
      queryBuilder.andWhere('notification.is_read = :isRead', {
        isRead: false,
      });
    }

    const [notifications, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      notifications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async markAsRead(notificationId: number, userId: number): Promise<void> {
    await this.notificationRepository.update(
      { id: notificationId, recipient_id: userId },
      { is_read: true, updated_at: new Date() },
    );
  }

  async markAllAsRead(userId: number): Promise<void> {
    await this.notificationRepository.update(
      { recipient_id: userId },
      { is_read: true, updated_at: new Date() },
    );
  }

  async deleteNotification(
    notificationId: number,
    userId: number,
  ): Promise<void> {
    await this.notificationRepository.delete({
      id: notificationId,
      recipient_id: userId,
    });
  }

  async getUnreadCount(userId: number): Promise<number> {
    const count = await this.notificationRepository.count({
      where: {
        recipient_id: userId,
        is_read: false,
      },
    });

    return count;
  }

  async checkTableExists(): Promise<boolean> {
    try {
      await this.notificationRepository.count();
      return true;
    } catch (error) {
      this.logger.error('Error checking table existence:', error);
      return false;
    }
  }

  private getNotificationTitle(type: NotificationType): string {
    switch (type) {
      case NotificationType.DRIVER_ASSIGNED_TO_SHIPMENT:
        return 'Driver Assigned';
      case NotificationType.SHIPMENT_IN_TRANSIT:
        return 'Shipment In Transit';
      case NotificationType.DELIVERY_COMPLETED:
        return 'Delivery Completed';
      case NotificationType.CARGO_PICKED_UP:
        return 'Cargo Picked Up';
      case NotificationType.DRIVER_ASSIGNED_TO_LOAD:
        return 'Driver Assignment Confirmed';
      case NotificationType.DRIVER_ASSIGNMENT_RECEIVED:
        return 'New Assignment';
      case NotificationType.DISPATCHER_QUOTE_ASSIGNMENT:
        return 'New Shipment Assignment';
      default:
        return 'Notification';
    }
  }
}
