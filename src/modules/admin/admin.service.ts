import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { User } from '../user/entities/user.entity';
import { CreateAdminDto } from './dtos/create-admin.dto';
import { Admin } from './entities/admin.entity';
import { TableAlias } from '@app/database/enums/table-alias.enum';
import { UserService } from '../user/user.service';
import { UpdateAdminDto } from './dtos/update-admin.dto';
import { CreateQEmployeeDto } from '../hr/dtos/create-employee.dto';
import { HrService } from '../hr/hr.service';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly hrService: HrService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Admin> {
    return this.adminRepository.createQueryBuilder(TableAlias.ADMIN);
  }

  async createAdminEmployee(dto: CreateQEmployeeDto, user_id: number) {
    return await this.hrService.addEmployee(dto, user_id);
  }

  async findAll(): Promise<Admin[]> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.ADMIN}.user`, 'user')
      .where(`${TableAlias.ADMIN}.deleted_at IS NULL`);
    return await query.getMany();
  }

  async createAdmin(dto: CreateAdminDto, user: User): Promise<Admin> {
    if (!dto.user) {
      throw new BadRequestException('User data is required to create Admin');
    }

    const createdUser = await this.authService.register(dto.user);
    try {
      dto.is_active = true;
      dto.is_admin = true;
      dto.added_by = user.id;

      const admin = this.adminRepository.create({
        ...dto,
        user: createdUser,
      });

      return await this.adminRepository.save(admin);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to create Admin',
        error.message,
      );
    }
  }

  async findOne(id: number): Promise<Admin> {
    const query = this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.ADMIN}.user`, 'user')
      .where(`${TableAlias.ADMIN}.id = :id`, { id });

    return await query.getOne();
  }

  async update(id: number, dto: UpdateAdminDto): Promise<Admin> {
    const admin = await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.DISPATCHER}.user`, 'user')
      .where(`${TableAlias.DISPATCHER}.id = :id`, { id })
      .getOne();
    if (!admin) {
      throw new NotFoundException(`Admin with ID ${id} not found`);
    }

    if (dto.user) {
      await this.userService.update(admin.user.id, dto.user);
    }

    try {
      const updatedAdmin = Object.assign(admin, {
        ...dto,
        user: admin.user,
      });
      return await this.adminRepository.save(updatedAdmin);
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to update Admin',
        error.message,
      );
    }
  }

  async remove(id: number): Promise<void> {
    const admin = await this.findOne(id);
    if (!admin) {
      throw new BadRequestException('Admin not found');
    }

    await this.adminRepository.remove(admin);
  }
}
