import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegionEntity } from './entities/region.entity';
import { User } from './entities/user.entity';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { RegionService } from './region.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, RegionEntity])],
  providers: [UserService, RegionService],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
