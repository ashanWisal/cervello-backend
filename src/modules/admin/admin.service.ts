import { TableAlias } from '@app/database/enums/table-alias.enum';
import { ROLE_HIERARCHY } from '@app/shared/constants';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { Customer } from '../customer/entities/customer.entity';
import { Dispatcher } from '../dispatcher/entities/dispatcher.entity';
import { Driver } from '../driver/entities/driver.entity';
import { CreateQEmployeeDto } from '../hr/dtos/create-employee.dto';
import { HrEntity } from '../hr/entities/hr.entity';
import { HrService } from '../hr/hr.service';
import { QuoteManager } from '../quote-manager/entities/quote-manager.entity';
import { ShipmentOrder } from '../shipment/entities/shipment-order.entity';
import { Shipment } from '../shipment/entities/shipment.entity';
import { NegotiationStateEnum } from '../shipment/enums/negotiation-state.enum';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { UserService } from '../user/user.service';
import { DashboardQueryDto, DashboardStatsDto, OrdersQueryDto } from './dto';
import { CreateAdminDto } from './dtos/create-admin.dto';
import { UpdateAdminDto } from './dtos/update-admin.dto';
import { Admin } from './entities/admin.entity';
import { EmployeeService } from '../employee/employee.service';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
    @InjectRepository(ShipmentOrder)
    private readonly shipmentOrderRepository: Repository<ShipmentOrder>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    @InjectRepository(QuoteManager)
    private readonly quoteManagerRepository: Repository<QuoteManager>,
    @InjectRepository(Dispatcher)
    private readonly dispatcherRepository: Repository<Dispatcher>,
    @InjectRepository(HrEntity)
    private readonly hrRepository: Repository<HrEntity>,
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly hrService: HrService,
    private readonly employeeService: EmployeeService,
    private readonly shipmentOrderService: ShipmentOrderService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Admin> {
    return this.adminRepository.createQueryBuilder(TableAlias.ADMIN);
  }

  async createAdminEmployee(dto: CreateQEmployeeDto, user_id: number) {
    return await this.employeeService.create(dto, user_id);
  }

  async getEmployees(user: User, query: any) {
    return await this.hrService.getEmployees(user, query);
  }

  async terminateEmployee(id: number) {
    return await this.hrService.deactivateEmployee(id);
  }

  async reactivateEmployee(id: number) {
    try {
      const user = await this.userService.findOne(id);
      if (!user) {
        throw new Error(`User not found at ID: ${id}`);
      }

      const res = await this.userService.update(id, { is_active: true });
      return res;
    } catch (error) {
      throw new Error('Failed to reactivate employee: ' + error.message);
    }
  }

  async findAll(): Promise<Admin[]> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.ADMIN}.user`, 'user')
      .where(`${TableAlias.ADMIN}.deleted_at IS NULL`);
    return await query.getMany();
  }

  async updateEmployees(id: number, dto: CreateQEmployeeDto) {
    return await this.hrService.updateEmployee(id, dto);
  }
  async createAdmin(dto: CreateAdminDto, user: User): Promise<Admin> {
    if (!dto.user) {
      throw new BadRequestException('User data is required to create Admin');
    }

    const createdUser = await this.authService.register(dto.user);
    try {
      dto.is_active = true;
      dto.is_admin = true;
      dto.added_by = user.id;

      const admin = this.adminRepository.create({
        ...dto,
        user: createdUser,
      });

      return await this.adminRepository.save(admin);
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
      return await this.adminRepository.save(updatedAdmin);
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
    queryDto?: DashboardQueryDto,
  ): Promise<DashboardStatsDto> {
    const { start_date, end_date, region_id } = queryDto || {};

    // Use admin's region if no region_id is provided in query
    const adminRegionId = region_id || user.region_id;

    // Build base query conditions
    let dateCondition = '';
    let regionCondition = '';
    const parameters: any = {};

    if (start_date && end_date) {
      dateCondition =
        'AND shipments.created_at BETWEEN :startDate AND :endDate';
      parameters.startDate = start_date;
      parameters.endDate = end_date;
    }

    // Always filter by region (either from query or admin's region)
    if (adminRegionId) {
      regionCondition =
        'AND (shipments.pickup_country_id = :regionId OR shipments.drop_off_country_id = :regionId)';
      parameters.regionId = adminRegionId;
    }

    // 1. Total Quotations Received (Total shipments)
    const totalQuotationsQuery = this.shipmentRepository
      .createQueryBuilder('shipments')
      .where('1=1 ' + dateCondition + regionCondition)
      .setParameters(parameters);

    const total_quotations_received = await totalQuotationsQuery.getCount();

    // 2. Approved Quotations (negotiation_state = 'ACCEPTED')
    const approvedQuotationsQuery = this.shipmentRepository
      .createQueryBuilder('shipments')
      .where(
        'shipments.negotiation_state = :acceptedState ' +
          dateCondition +
          regionCondition,
      )
      .setParameters({
        ...parameters,
        acceptedState: NegotiationStateEnum.ACCEPTED,
      });

    const approved_quotations = await approvedQuotationsQuery.getCount();

    // 3. Rejected Quotations (negotiation_state = 'REJECTED')
    const rejectedQuotationsQuery = this.shipmentRepository
      .createQueryBuilder('shipments')
      .where(
        'shipments.negotiation_state = :rejectedState ' +
          dateCondition +
          regionCondition,
      )
      .setParameters({
        ...parameters,
        rejectedState: NegotiationStateEnum.REJECTED,
      });

    const rejected_quotations = await rejectedQuotationsQuery.getCount();

    // 4. Completed Orders (shipment_orders with order_status = 'COMPLETED')
    let completedOrdersQuery = this.shipmentOrderRepository
      .createQueryBuilder('shipment_orders')
      .leftJoin('shipment_orders.shipment', 'shipments')
      .where('shipment_orders.order_status = :completedStatus')
      .setParameters({ completedStatus: DeliveryStatusEnum.COMPLETED });

    if (start_date && end_date) {
      completedOrdersQuery = completedOrdersQuery.andWhere(
        'shipment_orders.created_at BETWEEN :startDate AND :endDate',
        parameters,
      );
    }

    if (adminRegionId) {
      completedOrdersQuery = completedOrdersQuery.andWhere(
        '(shipments.pickup_country_id = :regionId OR shipments.drop_off_country_id = :regionId)',
        { regionId: adminRegionId },
      );
    }

    const completed_orders = await completedOrdersQuery.getCount();

    // 5. Revenue (total quote_amount from shipments that have shipment_orders - meaning business confirmed)
    let revenueQuery = this.shipmentOrderRepository
      .createQueryBuilder('shipment_orders')
      .leftJoin('shipment_orders.shipment', 'shipments')
      .select('SUM(shipments.quote_amount)', 'total_revenue')
      .where('shipment_orders.id IS NOT NULL'); // Any shipment_order means confirmed business

    if (start_date && end_date) {
      revenueQuery = revenueQuery.andWhere(
        'shipment_orders.created_at BETWEEN :startDate AND :endDate',
        parameters,
      );
    }

    if (adminRegionId) {
      revenueQuery = revenueQuery.andWhere(
        '(shipments.pickup_country_id = :regionId OR shipments.drop_off_country_id = :regionId)',
        { regionId: adminRegionId },
      );
    }

    const revenueResult = await revenueQuery.getRawOne();
    const revenue = parseFloat(revenueResult?.total_revenue || '0');

    // 6. Registered Customers
    let customersQuery =
      this.customerRepository.createQueryBuilder('customers');

    if (start_date && end_date) {
      customersQuery = customersQuery.where(
        'customers.created_at BETWEEN :startDate AND :endDate',
        parameters,
      );
    }

    const registered_customers = await customersQuery.getCount();

    // 7. Total Employees (based on user role)
    const total_employees = await this.getTotalEmployees(user, queryDto);

    return {
      total_quotations_received,
      approved_quotations,
      completed_orders,
      rejected_quotations,
      revenue,
      registered_customers,
      total_employees,
    };
  }

  private async getTotalEmployees(
    user: User,
    queryDto?: DashboardQueryDto,
  ): Promise<number> {
    const userRole = user.role.name as UserRoleEnum;
    const { start_date, end_date } = queryDto || {};

    const allowedRoles = ROLE_HIERARCHY[userRole] || [];

    if (allowedRoles.length === 0) {
      return 0;
    }

    // Count employees from different tables
    let totalCount = 0;

    // Count HR employees
    if (allowedRoles.includes(UserRoleEnum.HR)) {
      let hrQuery = this.hrRepository
        .createQueryBuilder('hrs')
        .leftJoin('hrs.user', 'user')
        .leftJoin('user.role', 'role')
        .where('role.name = :hrRole', { hrRole: UserRoleEnum.HR });

      if (start_date && end_date) {
        hrQuery = hrQuery.andWhere(
          'hrs.created_at BETWEEN :startDate AND :endDate',
          { startDate: start_date, endDate: end_date },
        );
      }

      totalCount += await hrQuery.getCount();
    }

    // Count Quote Managers
    if (allowedRoles.includes(UserRoleEnum.QUOTE_MANAGER)) {
      let qmQuery = this.quoteManagerRepository
        .createQueryBuilder('quote_managers')
        .leftJoin('quote_managers.user', 'user')
        .leftJoin('user.role', 'role')
        .where('role.name = :qmRole', { qmRole: UserRoleEnum.QUOTE_MANAGER });

      if (start_date && end_date) {
        qmQuery = qmQuery.andWhere(
          'quote_managers.created_at BETWEEN :startDate AND :endDate',
          { startDate: start_date, endDate: end_date },
        );
      }

      totalCount += await qmQuery.getCount();
    }

    // Count Dispatchers
    if (allowedRoles.includes(UserRoleEnum.DISPATCHER)) {
      let dispatcherQuery = this.dispatcherRepository
        .createQueryBuilder('dispatchers')
        .leftJoin('dispatchers.user', 'user')
        .leftJoin('user.role', 'role')
        .where('role.name = :dispatcherRole', {
          dispatcherRole: UserRoleEnum.DISPATCHER,
        });

      if (start_date && end_date) {
        dispatcherQuery = dispatcherQuery.andWhere(
          'dispatchers.created_at BETWEEN :startDate AND :endDate',
          { startDate: start_date, endDate: end_date },
        );
      }

      totalCount += await dispatcherQuery.getCount();
    }

    // Count W2 Drivers (company employees)
    if (allowedRoles.includes(UserRoleEnum.W2)) {
      let driverQuery = this.driverRepository
        .createQueryBuilder('drivers')
        .leftJoin('drivers.user', 'user')
        .leftJoin('user.role', 'role')
        .where(
          'role.name = :w2Role AND drivers.is_company_employee = :isCompanyEmployee',
          { w2Role: UserRoleEnum.W2, isCompanyEmployee: true },
        );

      if (start_date && end_date) {
        driverQuery = driverQuery.andWhere(
          'drivers.created_at BETWEEN :startDate AND :endDate',
          { startDate: start_date, endDate: end_date },
        );
      }

      totalCount += await driverQuery.getCount();
    }

    // Count Admins (only for SUPER_ADMIN)
    if (allowedRoles.includes(UserRoleEnum.ADMIN)) {
      let adminQuery = this.adminRepository
        .createQueryBuilder('admins')
        .leftJoin('admins.user', 'user')
        .leftJoin('user.role', 'role')
        .where('role.name = :adminRole', { adminRole: UserRoleEnum.ADMIN });

      if (start_date && end_date) {
        adminQuery = adminQuery.andWhere(
          'admins.created_at BETWEEN :startDate AND :endDate',
          { startDate: start_date, endDate: end_date },
        );
      }

      totalCount += await adminQuery.getCount();
    }

    return totalCount;
  }

  async getOrders(user: User, queryDto?: OrdersQueryDto) {
    return await this.shipmentOrderService.getOrders(user, queryDto);
  }
}
