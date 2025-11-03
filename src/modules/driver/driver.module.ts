import { Module, forwardRef } from '@nestjs/common';
import { DriverService } from './driver.service';
import { DriverController } from './driver.controller';
import { Driver } from './entities/driver.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { ApplicantService } from '../job/services/applicant.service';
import { JobApplicantService } from '../job/services/job-applicant.service';
import { Applicant } from '../job/entities/applicant.entity';
import { JobApplicant } from '../job/entities/job-applicant.entity';
import { JobModule } from '../job/job.module';
import { ShipmentModule } from '../shipment/shipment.module';
import { DocumentModule } from '../document/document.module';
import { LicenseEntity } from '../user/entities/license.entity';
import { LicenseService } from '../user/services/license.service';
import { NotificationModule } from '../notification/notification.module';
import { EmploymentExperience } from '../user/entities/employment-experience.entity';
import { EmploymentExperienceService } from '../user/services/employment-experience.service';
import { DocumentEntity } from '../document/entities/document.entity';
import { MailerUtil } from '@app/shared/helpers/mailer.util';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Driver,
      Applicant,
      JobApplicant,
      LicenseEntity,
      EmploymentExperience,
      DocumentEntity,
    ]),
    UserModule,
    AuthModule,
    forwardRef(() => JobModule),
    forwardRef(() => ShipmentModule),
    DocumentModule,
    NotificationModule,
  ],
  providers: [
    DriverService,
    ApplicantService,
    JobApplicantService,
    LicenseService,
    EmploymentExperienceService,
    MailerUtil,
  ],
  controllers: [DriverController],
  exports: [DriverService],
})
export class DriverModule {}
