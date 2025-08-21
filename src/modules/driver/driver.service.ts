import { TableAlias } from '@app/database/enums/table-alias.enum';
import { LicenseTypeEnum } from '@app/shared/enums/license-type.enum';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { DocumentService } from '../document/services/document.service';
import { ApplicantService } from '../job/services/applicant.service';
import { JobApplicantService } from '../job/services/job-applicant.service';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { AcceptRejectInviteDto } from './dtos/accept-reject-invite.dto';
import { CreateDriverDto } from './dtos/create.driver.dto';
import { FindAllDriverFilterDto } from './dtos/find.driver.filter.dto';
import { OrderAssignedFilters } from './dtos/order-assigned.dto';
import { CreateOwnerOperatorDriverDto } from './dtos/owner-operator-driver.dto';
import { Driver } from './entities/driver.entity';
import { DriverAvailabiityEnum } from './Enums/driver-availability';
import { DriverEntityTypeEnum } from './Enums/driver-entity-type.enum';
import { DriverTypeEnum } from './Enums/driver-type.enum';
// import { DriverMapperHelper } from './helpers/driver-mapper.helper';
// import { DocumentMetadataHelper } from './helpers/document-metadata.helper';
import { DocumentMetadataHelper } from '@app/shared/helpers/document-metadata.helper';
import { DriverMapperHelper } from '@app/shared/helpers/driver-mapper.helper';
import { ApplicationStatusEnum } from '../job/enums/application-status.enum';
import { LicenseService } from '../user/services/license.service';
import { AssignDriverTruckDto } from './dtos/assign-driver-truck.dto';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    private readonly authService: AuthService,
    @Inject(forwardRef(() => ApplicantService))
    private readonly applicantService: ApplicantService,
    @Inject(forwardRef(() => JobApplicantService))
    private readonly jobApplicantService: JobApplicantService,
    private readonly orderService: ShipmentOrderService,
    private readonly documentService: DocumentService,
    private readonly licenseService: LicenseService,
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

  // All assigned shipments to this drivers
  async findAllShipments(filterDto?: Partial<OrderAssignedFilters>) {
    return this.orderService.findOrderForPartners(filterDto);
  }

  // Get shipment orders for a specific driver
  async getDriverShipmentOrders(driverId: number) {
    return this.orderService.findOrderForPartners({ driver_id: driverId });
  }

  // Drivers

  async findAll(
    filterDto?: Partial<FindAllDriverFilterDto>,
    user?: User,
  ): Promise<Driver[]> {
    const { region_id, role, driver_type, is_company_employee, created_by_id } =
      filterDto;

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

    // Optional filters
    if (is_company_employee !== undefined) {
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
    return this.driverRepository
      .createQueryBuilder(TableAlias.DRIVER)
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, 'user')
      .where(`${TableAlias.DRIVER}.id = :id`, { id })
      .andWhere(`user.deleted_at IS NULL`)
      .andWhere('user.is_verified = :isVerified', { isVerified: true })
      .andWhere('user.is_active = :isActive', { isActive: true })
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

  async createDriver(
    data: CreateDriverDto,
    files: Express.Multer.File[],
  ): Promise<Driver> {
    if (!data.user) {
      throw new BadRequestException('User data is required to create Driver');
    }

    let createdUser;
    let createdApplicant;
    let createdDriver: Driver;

    if (!data.applicant) {
      throw new BadRequestException(
        'Applicant data is required to create Driver',
      );
    }

    if (!data.job_applicant) {
      throw new BadRequestException(
        'Job Applicant data is required to create Driver',
      );
    }

    try {
      createdUser = await this.authService.register(data.user);
      createdApplicant = await this.applicantService.createApplicant({
        ...data.applicant,
        user_id: createdUser.id,
      });
      const jobId = data.job_applicant?.job_id;
      await this.jobApplicantService.createJobApplicant({
        ...data.job_applicant,
        applicant_id: createdApplicant.id,
        job_id: jobId,
        application_status: ApplicationStatusEnum.PENDING,
        applied_at: new Date(),
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create User',
        error.message,
      );
    }

    try {
      // Use helper to filter and map data
      const driverData = DriverMapperHelper.filterFileFields(data);
      const driverEntityData = DriverMapperHelper.mapToDriverEntity(driverData);

      const driver = this.driverRepository.create({
        ...driverEntityData,
        user: createdUser,
      });
      createdDriver = await this.driverRepository.save(driver);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Driver',
        error.message,
      );
    }

    // Handle file uploads if files are provided
    if (files?.length) {
      try {
        // Use helper to create document metadata
        const documentsMeta = DocumentMetadataHelper.createDocumentMetadata(
          data.driver_type,
          files,
        );

        await this.documentService.uploadAndSaveDocuments(
          files,
          JSON.stringify(documentsMeta),
          createdUser,
          createdDriver.id,
          'Driver',
        );
      } catch (error) {
        console.error('Failed to upload documents:', error);
        // Don't fail the entire driver creation if document upload fails
      }
    }

    // Handle license creation if license data is provided
    if (
      data.license_number ||
      data.license_expiry_date ||
      data.license_country ||
      data.license_state ||
      data.cdl_class_type ||
      data.cdl_experience
    ) {
      try {
        await this.licenseService.create(
          {
            user_role: UserRoleEnum.DRIVER,
            license_type: LicenseTypeEnum.CDL,
            license_country: data.license_country,
            license_state: data.license_state,
            license_number: data.license_number,
            cdl_class_type: data.cdl_class_type,
            cdl_experience: data.cdl_experience,
            license_expiry_date: data.license_expiry_date,
            license_front_image: '',
            license_back_image: '',
          },
          createdUser,
        );
      } catch (error) {
        console.error('❌ Failed to create license:', error);
        // Don't fail the entire driver creation if license creation fails
      }
    }
    //   const finalDriver = await this.driverRepository
    // .createQueryBuilder('driver')
    // .leftJoinAndSelect('driver.user', 'user')
    // .leftJoinAndSelect('user.documents', 'documents')
    // .leftJoinAndSelect('user.licenses', 'licenses')
    // .select([
    //   'driver.id',
    //   'driver.driver_type',
    //   'driver.availability_status',
    //   'driver.is_partner',
    //   'driver.having_sayrate_business',
    //   'driver.dot_number',
    //   'driver.mc_number',
    //   'driver.entity_type',
    //   'driver.ddb_number',
    //   'driver.mc_authority_number',
    //   'driver.scae',
    //   'driver.fedral_id',
    //   'driver.surety_company',
    //   'driver.police_number',
    //   'driver.emergency_contact_number',
    //   'driver.emergency_contact_relation',
    //   'driver.highest_level_of_education',
    //   'driver.type_of_max_motor_vehicle_record',
    //   'driver.no_of_years_max_motor_vehicle_record',
    //   'driver.is_released_or_failed_drug_test',
    //   'driver.is_partner_with_cervello',
    //   'driver.is_approved',
    //   'driver.is_company_employee',
    //   'driver.is_active',
    //   'driver.is_able_to_Work_in_USA',
    //   'driver.is_able_to_Work_abroad',
    //   'driver.can_handle_endorsement_hazardous_material',
    //   'driver.can_handle_endorsement_tank_vehicles',
    //   'driver.can_handle_endorsement_passengers_vehicle',
    //   'driver.can_handle_endorsement_school_bus',
    //   'driver.can_handle_endorsement_double_type_trailers',
    //   'driver.can_handle_endorsement_tank_and_hazardous',
    //   'driver.can_handle_endorsement_mammal',
    //   'driver.can_handle_endorsement_automatic',
    //   'driver.created_at',
    //   'driver.updated_at',
    //   'driver.deleted_at',
    // ])
    // .addSelect([
    //   'user.id as user_id',
    //   'user.email',
    //   'user.security_level',
    //   'user.is_active',
    //   'user.job_title',
    //   'user.role_id',
    //   'user.region_id',
    //   'user.phone',
    //   'user.full_name',
    //   'user.date_of_birth',
    //   'user.gender',
    //   'user.ssn',
    //   'user.city',
    //   'user.createdAt',
    //   'user.updatedAt',
    //   'user.deleted_at',
    //   'user.is_verified',
    // ])
    // .addSelect([
    //   'documents.id as document_id',
    //   'documents.user_id',
    //   'documents.documentable_id',
    //   'documents.documentable_type',
    //   'documents.type',
    //   'documents.name',
    //   'documents.path',
    //   'documents.description',
    //   'documents.created_at',
    //   'documents.updated_at',
    // ])
    // .addSelect([
    //   'licenses.id as license_id',
    //   'licenses.user_id',
    //   'licenses.user_role',
    //   'licenses.license_type',
    //   'licenses.license_country',
    //   'licenses.license_state',
    //   'licenses.license_number',
    //   'licenses.cdl_class_type',
    //   'licenses.cdl_experience',
    //   'licenses.license_expiry_date',
    //   'licenses.license_front_image',
    //   'licenses.license_back_image',
    //   'licenses.created_at',
    //   'licenses.updated_at',
    // ])
    // .where('driver.id = :driverId', { driverId: createdDriver.id })
    // .andWhere(`user.deleted_at IS NULL`)
    // .andWhere('user.is_verified = :isVerified', { isVerified: true })
    // .andWhere('user.is_active = :isActive', { isActive: true })
    // .getOne();

    // Return driver with user, documents, and licenses (excluding password)
    try {
      console.log('📋 Querying driver with ID:', createdDriver.id);
      const finalDriver = await this.driverRepository.findOne({
        where: { id: createdDriver.id },
        relations: ['user', 'user.documents', 'user.licenses'],
        select: {
          id: true,
          driver_type: true,
          availability_status: true,
          is_partner: true,
          having_sayrate_business: true,
          dot_number: true,
          mc_number: true,
          entity_type: true,
          ddb_number: true,
          mc_authority_number: true,
          scae: true,
          fedral_id: true,
          surety_company: true,
          police_number: true,
          emergency_contact_number: true,
          emergency_contact_relation: true,
          highest_level_of_education: true,
          type_of_max_motor_vehicle_record: true,
          no_of_years_max_motor_vehicle_record: true,
          is_released_or_failed_drug_test: true,
          is_partner_with_cervello: true,
          is_approved: true,
          is_company_employee: true,
          is_active: true,
          is_able_to_Work_in_USA: true,
          is_able_to_Work_abroad: true,
          can_handle_endorsement_hazardous_material: true,
          can_handle_endorsement_tank_vehicles: true,
          can_handle_endorsement_passengers_vehicle: true,
          can_handle_endorsement_school_bus: true,
          can_handle_endorsement_double_type_trailers: true,
          can_handle_endorsement_tank_and_hazardous: true,
          can_handle_endorsement_mammal: true,
          can_handle_endorsement_automatic: true,
          created_at: true,
          updated_at: true,
          deleted_at: true,
          user: {
            id: true,
            email: true,
            security_level: true,
            is_active: true,
            job_title: true,
            role_id: true,
            region_id: true,
            phone: true,
            full_name: true,
            date_of_birth: true,
            gender: true,
            ssn: true,
            city: true,
            createdAt: true,
            updatedAt: true,
            deleted_at: true,
            is_verified: true,
            documents: {
              id: true,
              documentable_id: true,
              documentable_type: true,
              type: true,
              name: true,
              path: true,
              description: true,
              created_at: true,
              updated_at: true,
            },
            licenses: {
              id: true,
              user_id: true,
              user_role: true,
              license_type: true,
              license_country: true,
              license_state: true,
              license_number: true,
              cdl_class_type: true,
              cdl_experience: true,
              license_expiry_date: true,
              license_front_image: true,
              license_back_image: true,
              created_at: true,
              updated_at: true,
            },
          },
        },
      });

      console.log('✅ Final driver retrieved successfully');

      // Ensure the user is active and verified
      if (
        !finalDriver?.user?.is_verified ||
        !finalDriver?.user?.is_active ||
        finalDriver?.user?.deleted_at
      ) {
        throw new InternalServerErrorException(
          'Driver user is not properly configured',
        );
      }

      // Transform document paths to full S3 URLs
      if (finalDriver?.user?.documents) {
        console.log('🔄 Transforming document paths...');
        await this.documentService.transformDocumentPaths(
          finalDriver.user.documents,
        );
        console.log('✅ Document paths transformed');
      }

      console.log('🎉 CREATE DRIVER - Process completed successfully!');
      return finalDriver;
    } catch (error) {
      console.error('❌ Error in final driver query:', error.message);
      console.error('Full error:', error);
      throw new InternalServerErrorException(
        'Failed to retrieve final driver data',
        error.message,
      );
    }
  }

  async updateDriver(id: number, data: Partial<Driver>): Promise<Driver> {
    await this.driverRepository.update(id, data);
    return this.findOne(id);
  }
}
