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
import { DocumentMetadataHelper } from '@app/shared/helpers/document-metadata.helper';
import { DriverMapperHelper } from '@app/shared/helpers/driver-mapper.helper';
import { ApplicationStatusEnum } from '../job/enums/application-status.enum';
import { LicenseService } from '../user/services/license.service';
import { EmploymentExperienceService } from '../user/services/employment-experience.service';
import { AssignDriverTruckDto } from './dtos/assign-driver-truck.dto';
import { OwnerOperatorStatsDto } from './dtos/owner-operator-stats.dto';
import { RegisterDriverDto } from './dtos/register-driver.dto';
import { AssigneeStatusEnum } from '../shipment/enums/assginee-status.enum';
import { DeliveryStatusEnum } from '@app/shared/enums/delivery-status.enum';
import { UpdateDriverDto } from './dtos/update-driver.dto';
import { UserService } from '../user/user.service';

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
    @Inject(forwardRef(() => ShipmentOrderService))
    private readonly orderService: ShipmentOrderService,
    private readonly documentService: DocumentService,
    private readonly licenseService: LicenseService,
    private readonly employmentExperienceService: EmploymentExperienceService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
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

    // Optional filters
    if (show_company_w2_and_all_partners) {
      // Show W2 company employees OR all partner drivers (owner-operator/lease-own)
      query.andWhere(
        `(${TableAlias.DRIVER}.is_company_employee = :is_company_employee AND ${TableAlias.DRIVER}.driver_type = :w2_type) OR (${TableAlias.DRIVER}.driver_type IN (:owner_operator, :lease_own))`,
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

  //   async findOne(id: number): Promise<Driver | null> {
  //   return await this.driverRepository.findOne({
  //     where: { id },
  //     relations: [
  //       'user',
  //       'user.documents',
  //       'user.licenses',
  //       'user.role',
  //       // Add any other relations you need here, e.g.:
  //       // 'applicant',
  //       // 'job_applicant',
  //       // 'driver_truck',
  //     ],
  //   });
  // }

  async findDriverByUserId(userId: number): Promise<Driver | null> {
    return await this.driverRepository
      .createQueryBuilder(TableAlias.DRIVER)
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, 'user')
      .where(`${TableAlias.DRIVER}.user_id = :userId`, { userId })
      .andWhere(`user.deleted_at IS NULL`)
      .getOne();
  }

  async getDriverByUserId(userId: number): Promise<Driver | null> {
    return await this.driverRepository
      .createQueryBuilder(TableAlias.DRIVER)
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
        console.error('Failed to create license:', error);
        // Don't fail the entire driver creation if license creation fails
      }
    }

    // Return driver with user, documents, and licenses (excluding password)
    try {
      const finalDriver = await this.driverRepository.findOne({
        where: { id: createdDriver.id },
        relations: ['user', 'user.documents', 'user.licenses'],
      });

      // Ensure the driver was found
      if (!finalDriver) {
        throw new InternalServerErrorException(
          'Driver not found after creation',
        );
      }

      // Ensure the user exists
      if (!finalDriver.user) {
        throw new InternalServerErrorException(
          'Driver user relationship not found',
        );
      }

      // For newly created drivers, we only check if user is active and not deleted
      // Verification can happen later in the process
      if (!finalDriver.user.is_active || finalDriver.user.deleted_at) {
        throw new InternalServerErrorException(
          'Driver user is not active or has been deleted',
        );
      }

      // Transform document paths to full S3 URLs
      if (finalDriver?.user?.documents) {
        await this.documentService.transformDocumentPaths(
          finalDriver.user.documents,
        );
      }

      return finalDriver;
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to retrieve final driver data',
        error.message,
      );
    }
  }

  // Driver registration
  async registerDriver(registerDriverDto: RegisterDriverDto): Promise<Driver> {
    const { user, driver_type, additional_data } = registerDriverDto;

    if (!user) {
      throw new BadRequestException(
        'User data is required for driver registration',
      );
    }

    try {
      const createdUser = await this.createUserForDriver(user);

      const driverData = this.buildDriverData(
        createdUser.id,
        driver_type,
        additional_data,
      );

      const createdDriver = await this.driverRepository.save(
        driverData as Driver,
      );

      return createdDriver;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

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
        additionalData?.highest_level_of_education || 'Not specified',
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

  private createUpdateDocumentMetadata(files: Express.Multer.File[]): any[] {
    const documentMetadata: any[] = [];
    const fileFieldMap: Record<string, { type: string; name: string }> = {
      insurance_proof: {
        type: 'insurance_proof',
        name: 'Insurance Proof',
      },
      vehicle_registration: {
        type: 'vehicle_registration',
        name: 'Vehicle Registration',
      },
      maintenance_logs: {
        type: 'maintenance_logs',
        name: 'Maintenance Logs',
      },
      lease_agreement: {
        type: 'lease_agreement',
        name: 'Lease Agreement',
      },
      employment_eligibility_form: {
        type: 'employment_eligibility_form',
        name: 'Employment Eligibility Form',
      },
      payroll_form: {
        type: 'payroll_form',
        name: 'Payroll Form',
      },
      mvr_doc: {
        type: 'mvr_document',
        name: 'MVR Document',
      },
      drug_concent_doc: {
        type: 'drug_consent_document',
        name: 'Drug Consent Document',
      },
      medical_card: {
        type: 'medical_card',
        name: 'Medical Card',
      },
      cdl_front_image: {
        type: 'cdl_front_image',
        name: 'CDL Front Image',
      },
      cdl_back_image: {
        type: 'cdl_back_image',
        name: 'CDL Back Image',
      },
      cdl_license_front_image: {
        type: 'cdl_license_front',
        name: 'CDL License Front',
      },
      cdl_license_back_image: {
        type: 'cdl_license_back',
        name: 'CDL License Back',
      },
      license_front_image: {
        type: 'license_front',
        name: 'License Front',
      },
      license_back_image: {
        type: 'license_back',
        name: 'License Back',
      },
    };

    files.forEach((file) => {
      const fieldName = file.fieldname;
      const mapping = fileFieldMap[fieldName];

      if (mapping) {
        documentMetadata.push({
          type: file?.mimetype,
          name: file?.originalname,
          description: `${mapping.name} document`,
          field: fieldName,
        });
      }
    });

    return documentMetadata;
  }

  async updateDriverData(
    driverId: number,
    updateDriverDto: UpdateDriverDto,
    files?: Express.Multer.File[],
  ): Promise<Driver> {
    const existingDriver = await this.driverRepository.findOne({
      where: { id: driverId },
      relations: ['user', 'user.licenses', 'user.employment_experiences'],
    });

    if (!existingDriver) {
      throw new BadRequestException(`Driver with ID ${driverId} not found`);
    }

    if (!existingDriver.user) {
      throw new InternalServerErrorException(
        'Driver user relationship not found',
      );
    }

    try {
      const {
        user: userUpdate,
        license: licenseUpdate,
        employment_experiences: employmentExperiencesUpdate,
        ...driverUpdate
      } = updateDriverDto;

      if (files?.length) {
        try {
          // Create document metadata for uploaded files
          const documentsMeta = this.createUpdateDocumentMetadata(files);

          // Upload and save documents
          await this.documentService.uploadAndSaveDocuments(
            files,
            JSON.stringify(documentsMeta),
            existingDriver.user,
            driverId,
            'DriverFiles',
          );
        } catch (error) {
          console.error('Failed to upload documents during update:', error);
          // Don't fail the entire update if document upload fails
          // But log it for debugging
        }
      }

      if (userUpdate && Object.keys(userUpdate).length > 0) {
        await this.userService.update(existingDriver.user.id, userUpdate);
      }

      if (licenseUpdate && Object.keys(licenseUpdate).length > 0) {
        const { license_id, ...licenseData } = licenseUpdate;

        const processedLicenseData: any = { ...licenseData };

        // Only process license_expiry_date if it has a valid value
        if (
          licenseData?.license_expiry_date &&
          licenseData.license_expiry_date !== 'null' &&
          licenseData.license_expiry_date !== 'undefined' &&
          licenseData.license_expiry_date !== ''
        ) {
          processedLicenseData.license_expiry_date = new Date(
            licenseData.license_expiry_date,
          );
        } else {
          // Remove the field if it's invalid to prevent database issues
          delete processedLicenseData.license_expiry_date;
        }

        if (license_id) {
          // Update existing license
          const existingLicense =
            await this.licenseService.findById(license_id);

          if (!existingLicense) {
            throw new BadRequestException(
              `License with ID ${license_id} not found`,
            );
          }

          if (existingLicense.user_id !== existingDriver.user.id) {
            throw new BadRequestException(
              'License does not belong to this driver',
            );
          }

          await this.licenseService.update(license_id, processedLicenseData);
        } else {
          // Check if driver already has a license
          const existingLicense = await this.licenseService.findOneByUserId(
            existingDriver.user.id,
          );

          if (existingLicense) {
            // Update the existing license
            await this.licenseService.update(
              existingLicense.id,
              processedLicenseData,
            );
          } else {
            // Create new license if none exists
            const licensePayload = {
              ...processedLicenseData,
              user_role: UserRoleEnum.DRIVER,
              license_type:
                processedLicenseData.license_type || LicenseTypeEnum.CDL,
              license_country: processedLicenseData.license_country || 'USA',
              license_number: processedLicenseData.license_number || '',
              license_expiry_date:
                processedLicenseData.license_expiry_date || new Date(),
            };

            await this.licenseService.create(
              licensePayload as any,
              existingDriver.user,
            );
          }
        }
      }

      if (
        employmentExperiencesUpdate &&
        Array.isArray(employmentExperiencesUpdate) &&
        employmentExperiencesUpdate.length > 0
      ) {
        await this.employmentExperienceService.syncUserExperiences(
          existingDriver.user.id,
          employmentExperiencesUpdate,
        );
      }

      if (Object.keys(driverUpdate).length > 0) {
        await this.driverRepository.update(driverId, driverUpdate);
      }

      // const updatedDriver = await this.driverRepository.findOne({
      //   where: { id: driverId },
      //   relations: [
      //     'user',
      //     'user.licenses',
      //     'user.documents',
      //     'user.employment_experiences',
      //   ],
      // });

      // if (!updatedDriver) {
      //   throw new InternalServerErrorException(
      //     'Failed to retrieve updated driver data',
      //   );
      // }

      // if (updatedDriver?.user?.documents) {
      //   await this.documentService.transformDocumentPaths(
      //     updatedDriver.user.documents,
      //   );
      // }

      return;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to update driver data',
        error.message,
      );
    }
  }

  async getDriverById(id: number): Promise<Driver | null> {
    return await this.driverRepository.findOne({
      where: { id },
      relations: [
        'user',
        'user.licenses',
        'user.documents',
        'user.employment_experiences',
      ],
    });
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
