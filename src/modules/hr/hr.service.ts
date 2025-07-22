import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AuthService } from '../auth/auth.service';
import { DispatcherService } from '../dispatcher/dispatcher.service';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { CreateQEmployeeDto } from './dtos/create-employee.dto';
import { HrEntity } from './entities/hr.entity';
import { QuoteManagerService } from '../quote-manager/quote-manager.service';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateHrDto } from './dtos/create-hr.dto';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { UpdateHrDto } from './dtos/updare-hr.dto';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import { ChangeApplicationStatusDto } from '../job/dtos/change-application-status.dto';
import { ApplicantService } from '../job/services/applicant.service';
import { JobApplicantService } from '../job/services/job-applicant.service';

@Injectable()
export class HrService {
  constructor(
    @InjectRepository(HrEntity)
    private readonly hrRepository: Repository<HrEntity>,
    private readonly dispatcherService: DispatcherService,
    private readonly quoteManagerService: QuoteManagerService,
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly applicantService: ApplicantService,
    private readonly jobApplicantService: JobApplicantService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<HrEntity> {
    return this.hrRepository.createQueryBuilder(TableAlias.HR);
  }
  async addEmployee(dto: CreateQEmployeeDto, user_id: number) {
    if (!dto.user) {
      throw new BadRequestException('User data is required');
    }

    try {
      let createdEmployee;

      switch (dto.role) {
        case UserRoleEnum.DISPATCHER:
          dto.created_by = user_id;
          createdEmployee = await this.dispatcherService.create(dto);
          break;

        case UserRoleEnum.QUOTE_MANAGER:
          dto.created_by = user_id;
          createdEmployee = await this.quoteManagerService.create(dto);
          break;

        default:
          throw new BadRequestException('Unsupported employee role');
      }

      return {
        message: 'Employee added successfully',
        user: createdEmployee.user,
      };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to add employee',
        error.message,
      );
    }
  }

  async create(dto: CreateHrDto, user_id: number): Promise<HrEntity> {
    if (!dto.user) {
      throw new BadRequestException('User data is required to create HR');
    }

    const createdUser = await this.authService.register(dto.user);
    try {
      dto.created_by = user_id;
      const dispatcher = this.hrRepository.create({
        ...dto,
        user: createdUser,
      });

      return await this.hrRepository.save(dispatcher);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create HR',
        error.message,
      );
    }
  }

  async findAll(user: User): Promise<HrEntity[]> {
    const query = this.queryBuilder().where(
      `${TableAlias.QUOTE_MANAGER}.deleted_at IS NULL`,
    );

    if (user.role.name === UserRoleEnum.ADMIN) {
      query.andWhere(`${TableAlias.ADMIN}.created_by = :userId`, {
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
    const hr = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.HR}.user`, 'user')
      .where(`${TableAlias.HR}.id = :id`, { id })
      .getOne();

    if (!hr) {
      throw new NotFoundException(`HR with ID ${id} not found`);
    }

    if (dto.user) {
      await this.userService.update(hr.user.id, dto.user);
    }

    try {
      const updatedHr = Object.assign(hr, {
        ...dto,
        user: hr.user,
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

  async updateApplicationStatus(dto: ChangeApplicationStatusDto) {
    const applicant = await this.applicantService.findOne(dto.applicant_id);

    if (!applicant) {
      throw new NotFoundException('Applicant not found.');
    }

    const application =
      await this.jobApplicantService.findByJobIdAndApplicantId(
        dto.job_id,
        applicant.id,
      );

    if (!application) {
      throw new NotFoundException(
        'Application not found for given job and user',
      );
    }

    application.application_status = dto.application_status;
    application.scheduled_at = new Date(dto.scheduled_at);

    return await this.jobApplicantService.saveApplication(application);
  }
}
