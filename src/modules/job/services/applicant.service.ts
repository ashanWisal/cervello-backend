import { InjectRepository } from '@nestjs/typeorm';
import { Applicant } from '../entities/applicant.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { CreateApplicantDto } from '../dtos/create-applicant.dto';
import { InternalServerErrorException } from '@nestjs/common';

export class ApplicantService {
  constructor(
    @InjectRepository(Applicant)
    private readonly applicantRepository: Repository<Applicant>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Applicant> {
    return this.applicantRepository.createQueryBuilder(TableAlias.APPLICANT);
  }

  async createApplicant(dto: CreateApplicantDto): Promise<Applicant> {
    const applicant = this.applicantRepository.create(dto);
    return await this.applicantRepository.save(applicant);
  }

  async findOne(id: number): Promise<Applicant> {
    const applicant = await this.queryBuilder().where(
      `${TableAlias.APPLICANT}.id = :id`,
      { id },
    );

    if (!applicant) {
      throw new InternalServerErrorException('Applicant not found');
    }
    return await applicant.getOne();
  }
}
