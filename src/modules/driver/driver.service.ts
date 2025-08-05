import { TableAlias } from '@app/database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { ApplicantService } from '../job/services/applicant.service';
import { JobApplicantService } from '../job/services/job-applicant.service';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { User } from '../user/entities/user.entity';
import { AcceptRejectInviteDto } from './dtos/accept-reject-invite.dto';
import { CreateDriverDto } from './dtos/create.driver.dto';
import { FindAllDriverFilterDto } from './dtos/find.driver.filter.dto';
import { OrderAssignedFilters } from './dtos/order-assigned.dto';
import { CreateOwnerOperatorDriverDto } from './dtos/owner-operator-driver.dto';
import { Driver } from './entities/driver.entity';
import { DriverAvailabiityEnum } from './Enums/driver-availability';
import { DriverEntityTypeEnum } from './Enums/driver-entity-type.enum';
import { DriverTypeEnum } from './Enums/driver-type.enum';
import { DocumentService } from '../document/services/document.service';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    private readonly authService: AuthService,
    private readonly applicantService: ApplicantService,
    private readonly jobApplicantService: JobApplicantService,
    private readonly orderService: ShipmentOrderService,
    private readonly documentService: DocumentService,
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
      .where(`user.region_id = :regionId`, { regionId: region_id });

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

  // Drivers
  async findAll(
    filterDto?: Partial<FindAllDriverFilterDto>,
  ): Promise<Driver[]> {
    const { region_id, role, driver_type, is_company_employee } = filterDto;

    const query = this.queryBuilder().leftJoinAndSelect(
      `${TableAlias.DRIVER}.user`,
      `user`,
    );

    if (!!driver_type) {
      query.andWhere(`${TableAlias.DRIVER}.driver_type = :driver_type`, {
        driver_type,
      });
    }

    if (!!is_company_employee) {
      query.andWhere(
        `${TableAlias.DRIVER}.is_company_employee = :is_company_employee`,
        {
          is_company_employee,
        },
      );
    }

    if (region_id) {
      query.andWhere(`user.region_id = :region_id`, { region_id });
    }
    if (role) {
      query.andWhere(`user.role = :role`, { role });
    }
    return await query.getMany();
  }

  async findOne(id: number): Promise<Driver | null> {
    return this.driverRepository.findOneBy({ id });
  }

  async singleOrderDetails(id: number | string) {
    return this.orderService.findOne(id);
  }

  async acceptRejectOrder(order_id: number, flag: AcceptRejectInviteDto) {
    return this.orderService.updatePartnerInvite(order_id, flag);
  }

  async createOwnerOperatorDriver(
    user: User,
    data: CreateOwnerOperatorDriverDto,
  ): Promise<Driver> {
    if (!data) {
      throw new BadRequestException('User data is required to create Driver');
    }

    let createdUser;
    try {
      createdUser = await this.authService.register(data.user);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create User',
        error.message,
      );
    }

    try {
      const driver = this.driverRepository.create({
        ...data,
        user: createdUser,
      });
      driver.created_by_id = user.id;
      driver.availability_status = DriverAvailabiityEnum.AVAILABLE;
      driver.is_partner = false;
      driver.is_active = true;
      driver.entity_type = DriverEntityTypeEnum.INDIVIDUAL;
      driver.is_released_or_failed_drug_test = true;
      driver.is_company_employee = false;
      driver.driver_type = DriverTypeEnum.W2;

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
      });
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create User',
        error.message,
      );
    }

    try {
      const driver = this.driverRepository.create({
        ...data,
        user: createdUser,
      });
      createdDriver = await this.driverRepository.save(driver);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Driver',
        error.message,
      );
    }

    if (files?.length) {
      await this.documentService.uploadAndSaveDocuments(
        files,
        data.documentsMeta,
        createdUser,
        createdDriver.id,
        'Driver',
      );
    }

    return createdDriver;
  }
}
