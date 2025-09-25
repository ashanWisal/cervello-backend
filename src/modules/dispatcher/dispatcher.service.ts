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
import { ShipmentOrderFilterDto } from '../shipment/dtos/shipment-order-filter.dto';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { UserService } from '../user/user.service';
import { CreateDispatcherDto } from './dtos/create-dispatcher.dto';
import { UpdateDispatcherDto } from './dtos/update-dispatcher.dto';
import { Dispatcher } from './entities/dispatcher.entity';
import { FindAllDispatcherFilterDto } from './dtos/find-all-dispatcher-filter.dto';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { UpdateShipmentOrderDto } from '../shipment/dtos/update-shipment-order.dto';
import { DashboardQueryDto } from '../admin/dto';
import { MailerUtil } from '@app/shared/helpers/mailer.util';

@Injectable()
export class DispatcherService {
  private readonly logger = new Logger(DispatcherService.name);

  constructor(
    @InjectRepository(Dispatcher)
    private readonly dispatcherRepository: Repository<Dispatcher>,
    private readonly userService: UserService,
    @Inject(forwardRef(() => ShipmentOrderService)) // ← Add this
    private readonly shipmentOrderService: ShipmentOrderService,
    private readonly mailerUtil: MailerUtil,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Dispatcher> {
    return this.dispatcherRepository.createQueryBuilder(TableAlias.DISPATCHER);
  }

  async create(dto: CreateDispatcherDto): Promise<Dispatcher> {
    if (!dto.user) {
      throw new BadRequestException(
        'User data is required to create Dispatcher',
      );
    }

    const createdUser = await this.userService.register({
      ...dto.user,
      is_verified: true, // Skip email verification for employees
      is_active: true, // Employees should be immediately active
    });

    try {
      const dispatcher = this.dispatcherRepository.create({
        ...dto,
        user: createdUser,
      });

      const savedDispatcher = await this.dispatcherRepository.save(dispatcher);

      // Send welcome email with login credentials and password reset instructions
      try {
        await this.mailerUtil.sendEmployeeWelcomeEmail(
          createdUser.email,
          createdUser.full_name,
          'Dispatcher',
          dto.user.password,
        );
        this.logger.log(
          `Welcome email sent to dispatcher: ${createdUser.email}`,
        );
      } catch (emailError) {
        this.logger.warn(
          `Failed to send welcome email to dispatcher ${createdUser.email}:`,
          emailError,
        );
        // Continue with success response even if email fails
      }

      return savedDispatcher;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Dispatcher',
        error.message,
      );
    }
  }

  async findAll(dto: FindAllDispatcherFilterDto): Promise<Dispatcher[]> {
    const { region_id, role } = dto;
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DISPATCHER}.user`, 'user')
      .where(`${TableAlias.DISPATCHER}.deleted_at IS NULL`)
      .andWhere('user.is_verified = :isVerified', { isVerified: true })
      .andWhere('user.is_active = :isActive', { isActive: true });

    if (role !== UserRoleEnum.SUPER_ADMIN && region_id) {
      query.andWhere('user.region_id = :region_id', { region_id });
    }
    return await query.getMany();
  }

  async getShipmentOrders(filterDto: ShipmentOrderFilterDto) {
    return await this.shipmentOrderService.findAll(filterDto);
  }

  async shipmentOrderDetail(id: number) {
    return await this.shipmentOrderService.findOne(id);
  }

  async findOne(id: number): Promise<Dispatcher> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DISPATCHER}.user`, 'user')
      .where(`${TableAlias.DISPATCHER}.id = :id`, { id })
      .andWhere(`user.deleted_at IS NULL`)
      .andWhere('user.is_verified = :isVerified', { isVerified: true })
      .andWhere('user.is_active = :isActive', { isActive: true });

    return await query.getOne();
  }

  async update(id: number, dto: UpdateDispatcherDto): Promise<Dispatcher> {
    let updatedDispatcherUser;
    const dispatcher = await this.findOne(id);

    if (!dispatcher) {
      throw new NotFoundException(`Dispatcher with ID ${id} not found`);
    }

    if (dto.user) {
      console.log('Updating user for dispatcher', dto.user);
      updatedDispatcherUser = await this.userService.update(
        dispatcher.user.id,
        dto.user,
      );
    }
    console.log('Updated user for dispatcher', updatedDispatcherUser);
    try {
      const updatedDispatcher = Object.assign(dispatcher, {
        ...dto,
        user: updatedDispatcherUser,
      });

      return await this.dispatcherRepository.save(updatedDispatcher);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update Dispatcher',
        error.message,
      );
    }
  }

  async updateOrder(id: number, dto: UpdateShipmentOrderDto) {
    return await this.shipmentOrderService.update(id, dto);
  }

  async remove(id: number): Promise<void> {
    const dispatcher = await this.findOne(+id);
    if (!dispatcher) {
      throw new NotFoundException(`Dispatcher with ID ${id} not found`);
    }
    await this.dispatcherRepository.remove(dispatcher);
  }

  async getFilteredDispatchers(
    baseConditions: { region_id: number; role: UserRoleEnum },
    isActive: boolean | undefined,
  ) {
    const query = this.dispatcherRepository
      .createQueryBuilder('dispatchers')
      .leftJoinAndSelect('dispatchers.user', 'user')
      .where('dispatchers.deleted_at IS NULL');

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

    const result = await query.getMany();
    return result;
  }

  // Dashboard statistics method for AdminService
  async getDispatcherEmployeeCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder();

    if (dto.region_id) {
      query.leftJoin(`${TableAlias.DISPATCHER}.user`, 'user');
      query.leftJoin('user.role', 'role');
      query.where('role.name = :dispatcherRole', {
        dispatcherRole: UserRoleEnum.DISPATCHER,
      });
      query.andWhere('user.region_id = :regionId', { regionId: dto.region_id });
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.DISPATCHER}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }
}
