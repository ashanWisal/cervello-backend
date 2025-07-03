import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateDriverDto } from './dtos/create.driver.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Driver } from './entities/driver.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { User } from '../user/entities/user.entity';

@Injectable()
export class DriverService {
  constructor(
    @InjectRepository(Driver)
    private readonly driverRepository: Repository<Driver>,
    // private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Driver> {
    return this.driverRepository.createQueryBuilder(TableAlias.DRIVER);
  }

  async findDriversByDispatcherOrigin(user: User): Promise<Driver[]> {
    if (!user || !user.region_id) {
      throw new BadRequestException(
        'Logged in user does not have a region assigned',
      );
    }

    return this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DRIVER}.user`, `user`)
      .where(`user.region_id = :regionId`, { regionId: user.region_id })
      .getMany();
  }

  async findAll(): Promise<Driver[]> {
    return this.queryBuilder().getMany();
  }

  async findOne(id: number): Promise<Driver | null> {
    return this.driverRepository.findOneBy({ id });
  }

  async createDriver(data: CreateDriverDto): Promise<Driver> {
    if (!data.user) {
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
      return await this.driverRepository.save(driver);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Driver',
        error.message,
      );
    }
  }
}
