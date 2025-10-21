import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegionEntity } from './entities/region.entity';
import { User } from './entities/user.entity';
import { EmploymentExperience } from './entities/employment-experience.entity';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { RegionService } from './region.service';
import { EmploymentExperienceService } from './services/employment-experience.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, RegionEntity, EmploymentExperience]),
  ],
  providers: [UserService, RegionService, EmploymentExperienceService],
  controllers: [UserController],
  exports: [UserService, EmploymentExperienceService],
})
export class UserModule {}
