import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  EntityManager,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { DocumentService } from '../document/services/document.service';
import { ApplicantService } from '../job/services/applicant.service';
import { JobApplicantService } from '../job/services/job-applicant.service';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { AcceptRejectInviteDto } from './dtos/accept-reject-invite.dto';
import { FindAllDriverFilterDto } from './dtos/find.driver.filter.dto';
import { OrderAssignedFilters } from './dtos/order-assigned.dto';
import { CreateOwnerOperatorDriverDto } from './dtos/owner-operator-driver.dto';
import { Driver } from './entities/driver.entity';
import { DriverAvailabiityEnum } from './Enums/driver-availability';
import { DriverEntityTypeEnum } from './Enums/driver-entity-type.enum';
import { DriverTypeEnum } from './Enums/driver-type.enum';
import { ApplicationStatusEnum } from '../job/enums/application-status.enum';
import { LicenseEntity } from '../user/entities/license.entity';
import { EmploymentExperience } from '../user/entities/employment-experience.entity';
import { AssignDriverTruckDto } from './dtos/assign-driver-truck.dto';
import { OwnerOperatorStatsDto } from './dtos/owner-operator-stats.dto';
import { RegisterDriverDto } from './dtos/register-driver.dto';
import { AssigneeStatusEnum } from '../shipment/enums/assginee-status.enum';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import { UpdateDriverDto } from './dtos/update-driver.dto';
import { MailerUtil } from '@app/shared/helpers/mailer.util';

@Injectable()
export class DriverService {
  private readonly logger = new Logger(DriverService.name);
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly authService: AuthService,
    @Inject(forwardRef(() => ApplicantService))
    private readonly applicantService: ApplicantService,
    @Inject(forwardRef(() => JobApplicantService))
    private readonly jobApplicantService: JobApplicantService,
    @Inject(forwardRef(() => ShipmentOrderService))
    private readonly orderService: ShipmentOrderService,
    private readonly documentService: DocumentService,
    private readonly mailerUtil: MailerUtil,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Driver> {
    return this.driverRepository.createQueryBuilder(TableAlias.DRIVER);
  }

  async findDriversByOrigin(dto: FindAllDriverFilterDto): Promise<Driver[]> {
    const { region_id, role, driver_type } = dto;

    if (!role || !region_id) {
      throw new BadRequestException(
        'Logged in user does not have a region assigned',
      );
    }

    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, `user`)
      .where(`user.region_id = :regionId`, { regionId: region_id })
      .andWhere('user.is_verified = :isVerified', { isVerified: true })
      .andWhere('user.is_active = :isActive', { isActive: true });

    if (!!driver_type) {
      query.andWhere(`${TableAlias.DRIVER}.driver_type = :driver_type`, {
        driver_type,
      });
    }

    return await query.getMany();
  }

  async findAllShipments(filterDto?: Partial<OrderAssignedFilters>) {
    return this.orderService.findOrderForPartners(filterDto);
  }

  async getDriverShipmentOrders(driverId: number) {
    return this.orderService.findOrderForPartners({ driver_id: driverId });
  }

  async findAll(
    filterDto: Partial<FindAllDriverFilterDto> = {},
    user?: User,
  ): Promise<Driver[]> {
    const {
      region_id,
      role,
      driver_type,
      is_company_employee,
      show_company_w2_and_all_partners,
      created_by_id,
    } = filterDto;

    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, `user`)
      .leftJoinAndSelect(`user.licenses`, 'licenses')
      .where(`user.deleted_at IS NULL`)
      .andWhere('user.is_verified = :isVerified', { isVerified: true })
      .andWhere(`${TableAlias.DRIVER}.is_active = :isActive`, {
        isActive: true,
      })
      .andWhere(`${TableAlias.DRIVER}.is_approved = :isApproved`, {
        isApproved: true,
      })
      .andWhere('user.is_active = :isActive', { isActive: true });

    // Check if auth user is Lease Own or Owner Operator
    const isOwnerOrLease =
      user &&
      (user.role.name === UserRoleEnum.LEASE_OWN ||
        user.role.name === UserRoleEnum.OWNER_OPERATOR);

    if (isOwnerOrLease) {
      // Force W2 and created by auth user
      query.andWhere(`${TableAlias.DRIVER}.driver_type = :driver_type`, {
        driver_type: 'w2',
      });
      query.andWhere(`${TableAlias.DRIVER}.created_by_id = :created_by_id`, {
        created_by_id: user.id,
      });
    } else {
      // Use frontend query param if provided
      if (driver_type) {
        query.andWhere(`${TableAlias.DRIVER}.driver_type = :driver_type`, {
          driver_type,
        });
      }
      if (created_by_id) {
        query.andWhere(`${TableAlias.DRIVER}.created_by_id = :created_by_id`, {
          created_by_id,
        });
      }
    }

    if (show_company_w2_and_all_partners) {
      query.andWhere(
        `(
          (${TableAlias.DRIVER}.is_company_employee = :is_company_employee AND ${TableAlias.DRIVER}.driver_type = :w2_type)
          OR 
          (${TableAlias.DRIVER}.driver_type IN (:owner_operator, :lease_own))
        )`,
        {
          is_company_employee: true,
          w2_type: DriverTypeEnum.W2,
          owner_operator: DriverTypeEnum.OWNER_OPERATOR,
          lease_own: DriverTypeEnum.LEASE_OWN,
        },
      );
    } else if (is_company_employee !== undefined) {
      query.andWhere(
        `${TableAlias.DRIVER}.is_company_employee = :is_company_employee`,
        { is_company_employee },
      );
    }

    if (region_id) {
      query.andWhere(`user.region_id = :region_id`, { region_id });
    }

    if (role) {
      query.andWhere(`user.role.name = :role`, { role });
    }

    const result = await query.getMany();
    return result;
  }

  async findOne(id: number): Promise<Driver | null> {
    return await this.driverRepository
      .createQueryBuilder(TableAlias.DRIVER)
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, 'user')
      .where(`${TableAlias.DRIVER}.id = :id`, { id })
      .andWhere(`user.deleted_at IS NULL`)
      .andWhere('user.is_verified = :isVerified', { isVerified: true })
      .andWhere('user.is_active = :isActive', { isActive: true })
      .getOne();
  }

  async findAllDrivers(
    driver_type?: string,
    includeApplicants: boolean = true,
  ): Promise<Driver[]> {
    const qb = this.driverRepository
      .createQueryBuilder(TableAlias.DRIVER)
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, 'user')
      .leftJoinAndSelect(`user.licenses`, 'licenses')
      .leftJoin(
        TableAlias.APPLICANT,
        'a',
        'a.user_id = user.id AND a.deleted_at IS NULL',
      )
      .where(`user.deleted_at IS NULL`)
      .andWhere('user.is_verified = :isVerified', { isVerified: true })
      .andWhere('user.is_active = :isActive', { isActive: true });

    if (!includeApplicants) {
      qb.andWhere('a.id IS NULL');
    }

    if (driver_type && driver_type.toLowerCase() !== 'all') {
      qb.andWhere(`${TableAlias.DRIVER}.driver_type = :driver_type`, {
        driver_type,
      });
    }

    return qb.getMany();
  }

  async findDriverByUserId(userId: number): Promise<Driver | null> {
    return await this.driverRepository
      .createQueryBuilder(TableAlias.DRIVER)
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, 'user')
      .where(`${TableAlias.DRIVER}.user_id = :userId`, { userId })
      .andWhere(`user.deleted_at IS NULL`)
      .getOne();
  }

  async getDriverByUserId(userId: number): Promise<Driver | null> {
    return await this.queryBuilder()
      .where(`${TableAlias.DRIVER}.user_id = :userId`, { userId })
      .getOne();
  }

  async singleOrderDetails(id: number | string) {
    return this.orderService.findOne(id);
  }

  async acceptRejectOrder(order_id: number, flag: AcceptRejectInviteDto) {
    return this.orderService.updatePartnerInvite(order_id, flag);
  }

  async assignDriverandTruck(
    user: User,
    id: number,
    dto: AssignDriverTruckDto,
  ) {
    return this.orderService.assignDriverandTruck(user, id, dto);
  }

  async createOwnerOperatorDriver(
    authUser: User,
    data: CreateOwnerOperatorDriverDto,
  ): Promise<Driver> {
    if (!data) {
      throw new BadRequestException('User data is required to create Driver');
    }

    let createdUser;
    try {
      createdUser = await this.authService.register(data.user);
      if (!createdUser) {
        throw new InternalServerErrorException('Failed to create User');
      }

      const driver = await this.driverRepository.create({
        ...data,
        user: createdUser,
      });
      driver.created_by_id = authUser.id;
      driver.availability_status = DriverAvailabiityEnum.AVAILABLE;
      driver.is_partner = false;
      driver.is_active = true;
      driver.is_approved = true;
      driver.entity_type = DriverEntityTypeEnum.INDIVIDUAL;
      driver.is_released_or_failed_drug_test = true;
      driver.is_company_employee = false;
      driver.driver_type = DriverTypeEnum.W2;
      driver.is_partner_with_cervello = false;
      driver.can_handle_endorsement_hazardous_material = true;
      driver.can_handle_endorsement_tank_vehicles = true;
      driver.can_handle_endorsement_passengers_vehicle = true;
      driver.can_handle_endorsement_school_bus = true;
      driver.can_handle_endorsement_double_type_trailers = true;
      driver.can_handle_endorsement_tank_and_hazardous = true;
      driver.can_handle_endorsement_mammal = true;
      driver.can_handle_endorsement_automatic = true;
      driver.is_able_to_Work_in_USA = true;
      driver.is_able_to_Work_abroad = true;

      return await this.driverRepository.save(driver);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Driver',
        error.message,
      );
    }
  }

  async registerDriver(registerDriverDto: RegisterDriverDto): Promise<Driver> {
    const { user, driver_type, additional_data, job_id } = registerDriverDto;

    if (!user) {
      throw new BadRequestException(
        'User data is required for driver registration',
      );
    }

    try {
      const createdUser = await this.createUserForDriver(user);

      if (job_id) {
        const createdApplicant = await this.applicantService.createApplicant({
          user_id: createdUser.id,
        });

        await this.jobApplicantService.createJobApplicant({
          applicant_id: createdApplicant.id,
          job_id: job_id,
          application_status: ApplicationStatusEnum.PENDING,
          applied_at: new Date(),
        });
      }

      const driverData = this.buildDriverData(
        createdUser.id,
        driver_type,
        additional_data,
      );

      const createdDriver = await this.driverRepository.save(
        driverData as Driver,
      );

      // Send driver registration email
      try {
        if (createdUser?.email && createdUser?.full_name) {
          await this.mailerUtil.sendDriverRegistrationEmail(
            createdUser.full_name,
            createdUser.email,
            createdUser.role.name,
            new Date(),
          );
        }
      } catch (emailError) {
        // Log error but don't fail the operation
        this.logger.error(
          `Failed to send driver registration email to ${createdUser?.email}:`,
          emailError,
        );
      }

      return createdDriver;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to register driver',
        error.message,
      );
    }
  }

  private async createUserForDriver(userData: any): Promise<User> {
    try {
      const userPayload = { ...userData, is_verified: true };
      const createdUser = await this.authService.register(userPayload);

      if (!createdUser) {
        throw new InternalServerErrorException('Failed to create user account');
      }

      return createdUser;
    } catch (error) {
      throw new InternalServerErrorException(
        'User account creation failed',
        error.message,
      );
    }
  }

  private buildDriverData(
    userId: number,
    driverType: DriverTypeEnum,
    additionalData?: any,
  ): Partial<Driver> {
    const baseData = this.buildBaseDriverData(userId, driverType);
    const educationData = this.buildEducationAndRecordData(additionalData);
    const endorsementData = this.buildEndorsementData(additionalData);
    const typeSpecificData = this.buildDriverTypeSpecificData(
      driverType,
      additionalData,
    );

    return {
      ...baseData,
      ...educationData,
      ...endorsementData,
      ...typeSpecificData,
    };
  }

  private buildBaseDriverData(
    userId: number,
    driverType: DriverTypeEnum,
  ): Partial<Driver> {
    return {
      user_id: userId,
      driver_type: driverType,
      is_active: true,
      is_approved: false,
      is_partner: false,
      is_company_employee: driverType === DriverTypeEnum.W2,
      availability_status: DriverAvailabiityEnum.AVAILABLE,
      entity_type: DriverEntityTypeEnum.INDIVIDUAL,
      is_partner_with_cervello: false,
      created_by_id: userId,
    };
  }

  private buildEducationAndRecordData(additionalData?: any): Partial<Driver> {
    return {
      highest_level_of_education:
        additionalData?.highest_level_of_education || '',
      type_of_max_motor_vehicle_record:
        additionalData?.type_of_max_motor_vehicle_record || 'Clean',
      no_of_years_max_motor_vehicle_record:
        additionalData?.no_of_years_max_motor_vehicle_record || 0,
      is_released_or_failed_drug_test:
        additionalData?.is_released_or_failed_drug_test || false,
      is_able_to_Work_in_USA: additionalData?.is_able_to_Work_in_USA ?? true,
      is_able_to_Work_abroad: additionalData?.is_able_to_Work_abroad ?? false,
    };
  }

  private buildEndorsementData(additionalData?: any): Partial<Driver> {
    return {
      can_handle_endorsement_hazardous_material:
        additionalData?.can_handle_endorsement_hazardous_material ?? false,
      can_handle_endorsement_tank_vehicles:
        additionalData?.can_handle_endorsement_tank_vehicles ?? false,
      can_handle_endorsement_passengers_vehicle:
        additionalData?.can_handle_endorsement_passengers_vehicle ?? false,
      can_handle_endorsement_school_bus:
        additionalData?.can_handle_endorsement_school_bus ?? false,
      can_handle_endorsement_double_type_trailers:
        additionalData?.can_handle_endorsement_double_type_trailers ?? false,
      can_handle_endorsement_tank_and_hazardous:
        additionalData?.can_handle_endorsement_tank_and_hazardous ?? false,
      can_handle_endorsement_mammal:
        additionalData?.can_handle_endorsement_mammal ?? false,
      can_handle_endorsement_automatic:
        additionalData?.can_handle_endorsement_automatic ?? false,
    };
  }

  private buildDriverTypeSpecificData(
    driverType: DriverTypeEnum,
    additionalData?: any,
  ): Partial<Driver> {
    if (driverType === DriverTypeEnum.OWNER_OPERATOR) {
      return this.buildOwnerOperatorFields(additionalData);
    }

    if (driverType === DriverTypeEnum.W2) {
      return this.buildW2DriverFields(additionalData);
    }

    return {};
  }

  private buildOwnerOperatorFields(additionalData?: any): Partial<Driver> {
    return {
      dot_number: additionalData?.dot_number || '',
      ddb_number: additionalData?.ddb_number || '',
      mc_authority_number: additionalData?.mc_authority_number || '',
      scae: additionalData?.scae || '',
      fedral_id: additionalData?.federal_id || '',
      surety_company: additionalData?.surety_company || '',
      police_number: additionalData?.police_number || '',
      entity_type:
        additionalData?.entity_type || DriverEntityTypeEnum.INDIVIDUAL,
    };
  }

  private buildW2DriverFields(additionalData?: any): Partial<Driver> {
    return {
      mc_number: additionalData?.mc_number || '',
      emergency_contact_number: additionalData?.emergency_contact_number || '',
      emergency_contact_relation:
        additionalData?.emergency_contact_relation || '',
      is_company_employee: additionalData?.is_company_employee ?? true,
    };
  }

  async updateDriver(id: number, data: Partial<Driver>): Promise<Driver> {
    await this.driverRepository.update(id, data);
    return this.findOne(id);
  }

  private generateDocumentMetadata(files: Express.Multer.File[]): any[] {
    const documentMetadata: any[] = [];

    files.forEach((file) => {
      const fieldName = file.fieldname;

      if (fieldName) {
        documentMetadata.push({
          type: file?.mimetype,
          name: file?.originalname,
          description: `${fieldName}`,
        });
      }
    });

    return documentMetadata;
  }

  async updateDriverData(
    driverId: number,
    updateDriverDto: UpdateDriverDto,
    files?: Express.Multer.File[],
  ): Promise<{ success: boolean; message: string }> {
    try {
      const {
        user: userUpdate,
        licenses: licensesUpdate,
        employment_experiences: employmentExperiencesUpdate,
        ...driverUpdate
      } = updateDriverDto;

      const driverInfo = await this.validateDriverExists(driverId);
      const userId = driverInfo.userId;

      await this.dataSource.transaction(async (manager: EntityManager) => {
        await this.updateUserAndRelations(
          manager,
          userId,
          userUpdate,
          licensesUpdate,
          employmentExperiencesUpdate,
        );

        await this.updateDriverFields(manager, driverId, driverUpdate);
      });

      if (files?.length) {
        await this.handleDriverDocuments(driverId, files, driverInfo.user);
      }

      return {
        success: true,
        message: 'Driver data updated successfully',
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update driver data',
        error.message,
      );
    }
  }

  private async validateDriverExists(driverId: number): Promise<{
    userId: number;
    user: User;
  }> {
    const existingDriver = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, 'user')
      .where(`${TableAlias.DRIVER}.id = :driverId`, { driverId })
      .getOne();

    if (!existingDriver || !existingDriver.user) {
      throw new NotFoundException(`Driver with ID ${driverId} not found`);
    }

    return {
      userId: existingDriver.user.id,
      user: existingDriver.user,
    };
  }

  private async updateUserAndRelations(
    manager: EntityManager,
    userId: number,
    userUpdate?: Partial<User>,
    licensesUpdate?: any[],
    employmentExperiencesUpdate?: any[],
  ): Promise<void> {
    if (userUpdate && Object.keys(userUpdate).length > 0) {
      const userRepository = manager.getRepository(User);
      await userRepository.update(userId, userUpdate);
    }

    if (licensesUpdate && licensesUpdate.length > 0) {
      const licenseRepository = manager.getRepository(LicenseEntity);

      await licenseRepository.delete({ user_id: userId });

      const licensesData = licensesUpdate.map((licDto) => {
        const processedLicenseData: any = { ...licDto };
        delete processedLicenseData.id;

        return {
          ...processedLicenseData,
          user_id: userId,
        };
      });

      if (licensesData.length > 0) {
        const licensesToCreate = licenseRepository.create(licensesData);
        await licenseRepository.save(licensesToCreate);
      }
    }

    if (employmentExperiencesUpdate && employmentExperiencesUpdate.length > 0) {
      const experienceRepository = manager.getRepository(EmploymentExperience);

      const existingExperiences = await manager
        .getRepository(EmploymentExperience)
        .find({ where: { user_id: userId } });

      const existingIds = new Set(existingExperiences.map((exp) => exp.id));

      const incomingIds = new Set(
        employmentExperiencesUpdate
          .filter((exp) => exp.id)
          .map((exp) => exp.id),
      );

      const toDelete = Array.from(existingIds).filter(
        (id) => !incomingIds.has(id),
      );

      if (toDelete.length > 0) {
        await experienceRepository.delete(toDelete);
      }

      const toUpdate: Array<{
        id: number;
        data: Partial<EmploymentExperience>;
      }> = [];
      const toCreate: Partial<EmploymentExperience>[] = [];

      for (const expDto of employmentExperiencesUpdate) {
        if (expDto.id && existingIds.has(expDto.id)) {
          toUpdate.push({
            id: expDto.id,
            data: {
              ...expDto,
              start_date: expDto.start_date
                ? new Date(expDto.start_date)
                : undefined,
              end_date: expDto.end_date ? new Date(expDto.end_date) : undefined,
            },
          });
        } else {
          toCreate.push({
            ...expDto,
            user_id: userId,
            start_date: expDto.start_date
              ? new Date(expDto.start_date)
              : undefined,
            end_date: expDto.end_date ? new Date(expDto.end_date) : undefined,
            is_present: expDto.is_present ?? false,
            position: expDto.position || '',
            employer: expDto.employer || '',
            country: expDto.country || '',
            city: expDto.city || '',
          });
        }
      }

      if (toUpdate.length > 0) {
        await Promise.all(
          toUpdate.map(({ id, data }) => experienceRepository.update(id, data)),
        );
      }

      if (toCreate.length > 0) {
        const experiencesToCreate = experienceRepository.create(toCreate);
        await experienceRepository.save(experiencesToCreate);
      }
    }
  }

  private async updateDriverFields(
    manager: EntityManager,
    driverId: number,
    driverUpdate: Partial<UpdateDriverDto>,
  ): Promise<void> {
    if (Object.keys(driverUpdate).length > 0) {
      const driverRepository = manager.getRepository(Driver);
      await driverRepository.update(
        driverId,
        driverUpdate as unknown as Partial<Driver>,
      );
    }
  }

  private async handleDriverDocuments(
    driverId: number,
    files: Express.Multer.File[],
    user: User,
  ): Promise<void> {
    try {
      const newFiles = files.map((file) => file.fieldname);
      await this.documentService.cleanupDocuments(driverId, newFiles);

      const documentsMeta = this.generateDocumentMetadata(files);
      await this.documentService.uploadAndSaveDocuments(
        files,
        JSON.stringify(documentsMeta),
        user,
        driverId,
        TableAlias.DRIVER,
      );
    } catch (error) {
      console.error('Failed to upload documents during update:', error);
    }
  }

  async getDriverById(id: number): Promise<Driver | null> {
    return await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, 'user')
      .leftJoinAndSelect('user.licenses', 'licenses')
      .leftJoinAndSelect('user.documents', 'documents')
      .leftJoinAndSelect(
        'user.employment_experiences',
        'employment_experiences',
      )
      .where(`${TableAlias.DRIVER}.id = :id`, { id })
      .andWhere('user.deleted_at IS NULL')
      .getOne();
  }

  async getOwnerOperatorStats(user: User): Promise<OwnerOperatorStatsDto> {
    if (!user) {
      throw new BadRequestException('User data is required to fetch stats');
    }
    const userWithDriver = await this.driverRepository
      .createQueryBuilder(TableAlias.DRIVER)
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, 'user')
      .where(`user.id = :userId`, { userId: user.id })
      .getOne();

    if (!userWithDriver) {
      throw new BadRequestException('Driver profile not found for the user');
    }
    const assigneeId = userWithDriver.id;
    const allShipments = await this.orderService.findOrderForPartners({
      assignee_id: assigneeId,
    });
    const total_shipments = allShipments.length;
    const pending_shipments = allShipments.filter(
      (s) => s.assignee_status === AssigneeStatusEnum.PENDING,
    ).length;
    const approved_shipments = allShipments.filter(
      (s) => s.assignee_status === AssigneeStatusEnum.ACCEPTED,
    ).length;
    const rejected_shipments = allShipments.filter(
      (s) => s.assignee_status === AssigneeStatusEnum.REJECTED,
    ).length;
    const completed_shipments = allShipments.filter(
      (s) =>
        s.delivery_status === DeliveryStatusEnum.IN_PROGRESS ||
        s.delivery_status === DeliveryStatusEnum.IN_TRANSIT ||
        s.delivery_status === DeliveryStatusEnum.DELIVERED ||
        s.delivery_status === DeliveryStatusEnum.COMPLETED,
    ).length;
    return {
      total_shipments,
      pending_shipments,
      approved_shipments,
      rejected_shipments,
      completed_shipments,
    };
  }
}
