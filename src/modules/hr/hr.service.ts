import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { UserService } from '../user/user.service';
import { CreateHrDto } from './dtos/create-hr.dto';
import { UpdateHrDto } from './dtos/updare-hr.dto';
import { HrEntity } from './entities/hr.entity';
import { JobService } from '../job/services/job.service';
import { DriverService } from '../driver/driver.service';
import { DispatcherService } from '../dispatcher/dispatcher.service';
import { QuoteManagerService } from '../quote-manager/quote-manager.service';
import { FindFilteredJobDto } from '../job/dtos/find-filtered-jobs.dto';
import { FindAllDriverFilterDto } from '../driver/dtos/find.driver.filter.dto';
import { JobApplicantService } from '../job/services/job-applicant.service';
import { DashboardQueryDto } from '../admin/dto';
import { MailerUtil } from '@app/shared/helpers/mailer.util';
import { NotificationService } from '../notification/notification.service';
import { NotificationType } from '../notification/entities/notification.entity';

@Injectable()
export class HrService {
  private readonly logger = new Logger(HrService.name);

  constructor(
    @InjectRepository(HrEntity)
    private readonly hrRepository: Repository<HrEntity>,
    private readonly userService: UserService,
    private readonly jobService: JobService,
    private readonly driverService: DriverService,
    private readonly dispatcherService: DispatcherService,
    private readonly quoteManagerService: QuoteManagerService,
    private readonly jobapplicantService: JobApplicantService,
    private readonly mailerUtil: MailerUtil,
    private readonly notificationService: NotificationService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<HrEntity> {
    return this.hrRepository.createQueryBuilder(TableAlias.HR);
  }

  async getstats(user: User) {
    try {
      const allDispatchers =
        await this.dispatcherService.getFilteredDispatchers(
          { region_id: user.region_id, role: user.role.name as UserRoleEnum },
          undefined,
        );

      const allQuoteManagers =
        await this.quoteManagerService.getFilteredQuoteManagers(
          { region_id: user.region_id, role: user.role.name as UserRoleEnum },
          undefined,
        );

      const allHrEmployees = await this.getFilteredHrEmployees(user, undefined);

      const employeeCount =
        allDispatchers.length + allQuoteManagers.length + allHrEmployees.length;

      const allJobs = await this.jobService.findAll({
        region_id: user.region_id,
      } as FindFilteredJobDto);
      const jobCount = allJobs.length;

      const allDrivers = await this.driverService.findAll(
        { region_id: user.region_id } as FindAllDriverFilterDto,
        user,
      );
      const driverCount = allDrivers.length;

      const allApplicants = await this.jobapplicantService.findAll();
      const applicantCount = allApplicants.length;

      return {
        totalEmployees: employeeCount,
        totalJobs: jobCount,
        totalApplicants: applicantCount,
        totalDrivers: driverCount,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to get employee counts',
        error.message,
      );
    }
  }

  async create(dto: CreateHrDto, user_id: number): Promise<HrEntity> {
    if (!dto.user) {
      throw new BadRequestException('User data is required to create HR');
    }

    // Use userService.register directly to ensure proper password hashing
    // and skip email verification for employees
    const createdUser = await this.userService.register({
      ...dto.user,
      is_verified: true, // Skip email verification for employees
      is_active: true, // Employees should be immediately active
    });

    try {
      dto.created_by = user_id;
      const hr = this.hrRepository.create({
        ...dto,
        user: createdUser,
      });

      const savedHr = await this.hrRepository.save(hr);

      // Send welcome email with login credentials and password reset instructions
      try {
        await this.mailerUtil.sendEmployeeWelcomeEmail(
          createdUser.email,
          createdUser.full_name,
          'HR',
          dto.user.password,
        );
        this.logger.log(`Welcome email sent to HR: ${createdUser.email}`);
      } catch (emailError) {
        this.logger.warn(
          `Failed to send welcome email to HR ${createdUser.email}:`,
          emailError,
        );
        // Continue with success response even if email fails
      }

      // Create notification for new HR employee
      try {
        await this.notificationService.createRoleBasedNotification(['admin'], {
          type: NotificationType.EMPLOYEE_HIRED,
          message: `${createdUser.full_name} has been hired as HR`,
          metadata: {
            employeeName: createdUser.full_name,
            role: 'HR',
            employeeId: savedHr.id,
          },
        });
      } catch (notificationError) {
        this.logger.warn(
          `Failed to create notification for new HR employee: ${notificationError.message}`,
        );
      }

      return savedHr;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create HR',
        error.message,
      );
    }
  }

  async findAll(user: User): Promise<HrEntity[]> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.HR}.user`, 'user')
      .where(`${TableAlias.HR}.deleted_at IS NULL`);

    if (
      user.role.name === UserRoleEnum.ADMIN ||
      user.role.name === UserRoleEnum.HR
    ) {
      query.andWhere(`${TableAlias.HR}.created_by = :userId`, {
        userId: user.id,
      });
    }

    return await query.getMany();
  }

  async findOne(id: number): Promise<HrEntity> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.HR}.user`, 'user')
      .where(`${TableAlias.HR}.id = :id`, { id });

    return await query.getOne();
  }

  async update(id: number, dto: UpdateHrDto): Promise<HrEntity> {
    let updatedValue;
    const hr = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.HR}.user`, 'user')
      .where(`${TableAlias.HR}.id = :id`, { id })
      .getOne();

    if (!hr) {
      throw new NotFoundException(`HR with ID ${id} not found`);
    }

    if (dto.user) {
      updatedValue = await this.userService.update(hr.user.id, dto.user);
    }

    try {
      const updatedHr = Object.assign(hr, {
        ...dto,
        user: updatedValue,
      });

      return await this.hrRepository.save(updatedHr);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update HR',
        error.message,
      );
    }
  }

  async remove(id: number): Promise<void> {
    const hr = await this.findOne(+id);
    if (!hr) {
      throw new NotFoundException(`HR with ID ${id} not found`);
    }
    await this.hrRepository.remove(hr);
  }

  async getFilteredHrEmployees(user: User, isActive: boolean | undefined) {
    const query = this.hrRepository
      .createQueryBuilder('hrs')
      .leftJoinAndSelect('hrs.user', 'user')
      .where('hrs.deleted_at IS NULL');

    // Apply region filtering for HR employees
    if (user?.region_id) {
      query.andWhere('user.region_id = :regionId', {
        regionId: user.region_id,
      });
    }

    // Apply is_active filtering
    if (isActive !== undefined) {
      query.andWhere('user.is_active = :isActive', { isActive });
    }

    return await query.getMany();
  }

  // Dashboard statistics method for AdminService
  async getHREmployeeCount(dto: DashboardQueryDto): Promise<number> {
    let query = this.queryBuilder();

    if (dto.region_id) {
      query.leftJoin(`${TableAlias.HR}.user`, 'user');
      query.leftJoin('user.role', 'role');
      query.where('role.name = :hrRole', { hrRole: UserRoleEnum.HR });
      query.andWhere('user.region_id = :regionId', { regionId: dto.region_id });
    }

    if (dto.start_date && dto.end_date) {
      query = query.andWhere(
        `${TableAlias.HR}.created_at BETWEEN :startDate AND :endDate`,
        { startDate: dto.start_date, endDate: dto.end_date },
      );
    }

    return await query.getCount();
  }
}
