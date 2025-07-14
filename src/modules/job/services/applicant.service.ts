import { InjectRepository } from '@nestjs/typeorm';
import { Applicant } from '../entities/applicant.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { TableAlias } from '@app/database/enums/table-alias.enum';

export class ApplicantService {
  constructor(
    @InjectRepository(Applicant)
    private readonly jobRepository: Repository<Applicant>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Applicant> {
    return this.jobRepository.createQueryBuilder(TableAlias.APPLICANT);
  }
}
