import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}
  async getRole(roleName: UserRoleEnum): Promise<Role | null> {
    return await this.roleRepository.findOneBy({ name: roleName });
  }
}
