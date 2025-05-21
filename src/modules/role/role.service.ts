import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRoleEnum } from '../user/Enums/user-roles.enum';
import { Role } from './entities/role.entity';
import { CustomerService } from '../customer/customer.service';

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
