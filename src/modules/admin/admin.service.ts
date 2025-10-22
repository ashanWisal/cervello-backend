import { TableAlias } from '@app/database/enums/table-alias.enum';
import { ROLE_HIERARCHY } from '@app/shared/constants';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { UserService } from '../user/user.service';
import { DashboardQueryDto, DashboardStatsDto, OrdersQueryDto } from './dto';
import { CreateAdminDto } from './dtos/create-admin.dto';
import { UpdateAdminDto } from './dtos/update-admin.dto';
import { Admin } from './entities/admin.entity';
import { ShipmentService } from '../shipment/services/shipment.service';
import { CustomerService } from '../customer/customer.service';
import { JobService } from '../job/services/job.service';
import { HrService } from '../hr/hr.service';
import { QuoteManagerService } from '../quote-manager/quote-manager.service';
import { DispatcherService } from '../dispatcher/dispatcher.service';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../notification/entities/notification.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly shipmentService: ShipmentService,
    private readonly customerService: CustomerService,
    private readonly jobService: JobService,
    private readonly shipmentOrderService: ShipmentOrderService,
    private readonly hrService: HrService,
    private readonly quotemanagerService: QuoteManagerService,
    private readonly dispatcherService: DispatcherService,
    private readonly notificationService: NotificationService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Admin> {
    return this.adminRepository.createQueryBuilder(TableAlias.ADMIN);
  }

  async findAll(): Promise<Admin[]> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.ADMIN}.user`, 'user')
      .where(`${TableAlias.ADMIN}.deleted_at IS NULL`);
    return await query.getMany();
  }

  async createAdmin(dto: CreateAdminDto, user: User): Promise<Admin> {
    if (!dto.user) {
      throw new BadRequestException('User data is required to create Admin');
    }

    const createdUser = await this.authService.register(dto.user);
    try {
      dto.is_active = true;
      dto.is_super_admin = true;
      dto.added_by = user.id;

      const admin = this.adminRepository.create({
        ...dto,
        user: createdUser,
      });

      const savedAdmin = await this.adminRepository.save(admin);

      // Create notification for new admin creation
      try {
        await this.notificationService.createRoleBasedNotification(
          ['super_admin'],
          {
            type: NotificationType.NEW_ADMIN_CREATED,
            message: `New admin user ${createdUser.full_name} has been created`,
            metadata: {
              adminName: createdUser.full_name,
              adminId: savedAdmin.id,
            },
          },
        );
      } catch (notificationError) {
        console.warn(
          `Failed to create notification for new admin: ${notificationError.message}`,
        );
      }

      return savedAdmin;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Admin',
        error.message,
      );
    }
  }

  async findOne(id: number): Promise<Admin> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.ADMIN}.user`, 'user')
      .where(`${TableAlias.ADMIN}.id = :id`, { id });

    return await query.getOne();
  }

  async update(id: number, dto: UpdateAdminDto): Promise<Admin> {
    const admin = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DISPATCHER}.user`, 'user')
      .where(`${TableAlias.DISPATCHER}.id = :id`, { id })
      .getOne();
    if (!admin) {
      throw new NotFoundException(`Admin with ID ${id} not found`);
    }

    if (dto.user) {
      await this.userService.update(admin.user.id, dto.user);
    }

    try {
      const updatedAdmin = Object.assign(admin, {
        ...dto,
        user: admin.user,
      });
      const savedAdmin = await this.adminRepository.save(updatedAdmin);

      // Create notification for admin role update
      try {
        await this.notificationService.createNotification({
          type: NotificationType.ADMIN_ROLE_UPDATED,
          message: `Admin role permissions have been updated for ${admin.user.full_name}`,
          recipient_id: admin.user.id,
          metadata: {
            adminName: admin.user.full_name,
            adminId: admin.id,
          },
        });
      } catch (notificationError) {
        console.warn(
          `Failed to create notification for admin update: ${notificationError.message}`,
        );
      }

      return savedAdmin;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update Admin',
        error.message,
      );
    }
  }

  async remove(id: number): Promise<void> {
    const admin = await this.findOne(id);
    if (!admin) {
      throw new BadRequestException('Admin not found');
    }

    await this.adminRepository.remove(admin);
  }

  async getDashboardStats(
    user: User,
    queryDto: DashboardQueryDto,
  ): Promise<DashboardStatsDto> {
    let adminRegionId: number | undefined;
    if (user.role === (UserRoleEnum.ADMIN as any)) {
      adminRegionId = user.region_id;
    }

    const [
      total_quotations_received,
      approved_quotations,
      rejected_quotations,
      completed_orders,
      revenue,
      registered_customers,
      total_employees,
      total_jobs_created_by_hr,
    ] = await Promise.all([
      this.shipmentService.getTotalQuotationsCount({
        region_id: adminRegionId,
        start_date: queryDto.start_date,
        end_date: queryDto.end_date,
      }),
      this.shipmentService.getApprovedQuotationsCount({
        region_id: adminRegionId,
        start_date: queryDto.start_date,
        end_date: queryDto.end_date,
      }),
      this.shipmentService.getRejectedQuotationsCount({
        region_id: adminRegionId,
        start_date: queryDto.start_date,
        end_date: queryDto.end_date,
      }),
      this.shipmentOrderService.getCompletedOrdersCount({
        region_id: adminRegionId,
        start_date: queryDto.start_date,
        end_date: queryDto.end_date,
      }),
      this.shipmentOrderService.getTotalRevenue({
        region_id: adminRegionId,
        start_date: queryDto.start_date,
        end_date: queryDto.end_date,
      }),
      this.customerService.getRegisteredCustomersCount({
        region_id: adminRegionId,
      }),

      this.getTotalEmployees(user, {
        region_id: adminRegionId,
        start_date: queryDto.start_date,
        end_date: queryDto.end_date,
      }),

      this.jobService.getJobsCreatedByHRCount({
        region_id: adminRegionId,
        start_date: queryDto.start_date,
        end_date: queryDto.end_date,
      }),
    ]);

    return {
      total_quotations_received,
      approved_quotations,
      completed_orders,
      rejected_quotations,
      revenue,
      registered_customers,
      total_employees,
      total_jobs_created_by_hr,
    };
  }

  private async getTotalEmployees(
    user: User,
    queryDto?: DashboardQueryDto,
  ): Promise<number> {
    const userRole = user.role as unknown as UserRoleEnum;

    const allowedRoles = ROLE_HIERARCHY[userRole] || [];

    if (allowedRoles.length === 0) {
      return 0;
    }

    // Count employees from different tables
    let totalHr = 0;
    let totalQuoteManagers = 0;
    let totalDispatchers = 0;

    // Count HR employees
    if (allowedRoles.includes(UserRoleEnum.HR)) {
      totalHr = await this.hrService.getHREmployeeCount(queryDto);
    }

    // Count Quote Managers
    if (allowedRoles.includes(UserRoleEnum.QUOTE_MANAGER)) {
      totalQuoteManagers =
        await this.quotemanagerService.getQuoteManagerEmployeeCount(queryDto);
    }

    // Count Dispatchers
    if (allowedRoles.includes(UserRoleEnum.DISPATCHER)) {
      totalDispatchers =
        await this.dispatcherService.getDispatcherEmployeeCount(queryDto);
    }

    // Count W2 Drivers (company employees)
    // if (allowedRoles.includes(UserRoleEnum.W2)) {
    //   let driverQuery = this.driverRepository
    //     .createQueryBuilder('drivers')
    //     .leftJoin('drivers.user', 'user')
    //     .leftJoin('user.role', 'role')
    //     .where(
    //       'role.name = :w2Role AND drivers.is_company_employee = :isCompanyEmployee',
    //       { w2Role: UserRoleEnum.W2, isCompanyEmployee: true },
    //     );

    //   if (start_date && end_date) {
    //     driverQuery = driverQuery.andWhere(
    //       'drivers.created_at BETWEEN :startDate AND :endDate',
    //       { startDate: start_date, endDate: end_date },
    //     );
    //   }

    //   totalCount += await driverQuery.getCount();
    // }

    // Count Admins (only for SUPER_ADMIN)
    // if (allowedRoles.includes(UserRoleEnum.ADMIN)) {
    //   let adminQuery = this.adminRepository
    //     .createQueryBuilder('admins')
    //     .leftJoin('admins.user', 'user')
    //     .leftJoin('user.role', 'role')
    //     .where('role.name = :adminRole', { adminRole: UserRoleEnum.ADMIN });

    //   if (start_date && end_date) {
    //     adminQuery = adminQuery.andWhere(
    //       'admins.created_at BETWEEN :startDate AND :endDate',
    //       { startDate: start_date, endDate: end_date },
    //     );
    //   }

    //   totalCount += await adminQuery.getCount();
    // }
    const totalCount = totalHr + totalQuoteManagers + totalDispatchers;
    return totalCount;
  }

  async getOrders(user: User, queryDto?: OrdersQueryDto) {
    return await this.shipmentOrderService.getOrders(user, queryDto);
  }
}
