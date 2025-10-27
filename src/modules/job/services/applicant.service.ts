import { TableAlias } from '@app/database/enums/table-alias.enum';
import { User } from '@app/modules/user/entities/user.entity';
import { InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateApplicantDto } from '../dtos/create-applicant.dto';
import { FindAllApplicantDto } from '../dtos/find-all-applicant.dto';
import { Applicant } from '../entities/applicant.entity';
import { ApplicationStatusEnum } from '../enums/application-status.enum';

export class ApplicantService {
  constructor(
    @InjectRepository(Applicant)
    private readonly applicantRepository: Repository<Applicant>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Applicant> {
    return this.applicantRepository.createQueryBuilder(TableAlias.APPLICANT);
  }

  async findAll(user: User, dto: FindAllApplicantDto): Promise<Applicant[]> {
    const { job_id, application_status } = dto;

    const query = this.queryBuilder()
      .leftJoinAndSelect(
        `${TableAlias.APPLICANT}.applications`,
        'job_applicant',
      )
      .leftJoinAndSelect(`${TableAlias.APPLICANT}.user`, 'user')
      .leftJoinAndSelect(`job_applicant.job`, 'job')
      .where(`${TableAlias.APPLICANT}.deleted_at IS NULL`)
      .andWhere('job_applicant.application_status != :excludedStatus', {
        excludedStatus: ApplicationStatusEnum.HIRED,
      })
      .andWhere(`job_applicant.id IS NOT NULL`);

    //There will be only 1 HR and we need to show all applicants to him not specific to origin
    // if (user.region_id !== null && user.region_id !== undefined) {
    //   query.andWhere('user.region_id = :region_id', {
    //     region_id: user.region_id,
    //   });
    // }

    if (!!job_id) {
      query.andWhere('job_applicant.job_id = :job_id', { job_id });
    }

    if (!!application_status) {
      query.andWhere('job_applicant.application_status = :application_status', {
        application_status,
      });
    }

    return await query.getMany();
  }

  async createApplicant(dto: CreateApplicantDto): Promise<Applicant> {
    const applicant = this.applicantRepository.create(dto);
    return await this.applicantRepository.save(applicant);
  }

  async findOne(id: number): Promise<Applicant> {
    const applicant = await this.queryBuilder()
      .where(`${TableAlias.APPLICANT}.id = :id`, { id })
      .leftJoinAndSelect(`${TableAlias.APPLICANT}.user`, 'user')
      .getOne();

    if (!applicant) {
      throw new InternalServerErrorException('Applicant not found');
    }
    return applicant;
  }

  async findByUserId(user_id: number): Promise<Applicant | null> {
    const applicant = await this.queryBuilder()
      .where(`${TableAlias.APPLICANT}.user_id = :user_id`, { user_id })
      .andWhere(`${TableAlias.APPLICANT}.deleted_at IS NULL`)
      .leftJoinAndSelect(`${TableAlias.APPLICANT}.user`, 'user')
      .getOne();

    return applicant;
  }
}
