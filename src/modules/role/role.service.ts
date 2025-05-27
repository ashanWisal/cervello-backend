import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { CreateRoleDto } from './dto/create-role.dto';
import { PermissionService } from './permission.service';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly permissionService: PermissionService,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const { name, description, permissions } = createRoleDto;
    const permissionEntities =
      await this.permissionService.findByIds(permissions);

    const role = this.roleRepository.create({
      name,
      description,
      permissions: permissionEntities,
    });
    return this.roleRepository.save(role);
  }
  async getRole(roleName: UserRoleEnum): Promise<Role | null> {
    return await this.roleRepository.findOneBy({ name: roleName });
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository
      .createQueryBuilder('role')
      .leftJoinAndSelect('role.permissions', 'permission')
      .getMany();
  }

  async findOne(id: number): Promise<Role> {
    return this.roleRepository
      .createQueryBuilder('role')
      .leftJoinAndSelect('role.permissions', 'permission')
      .where('role.id = :id', { id })
      .getOneOrFail();
  }

  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.roleRepository.findOneOrFail({ where: { id } });

    if (updateRoleDto.name) role.name = updateRoleDto.name;
    if (updateRoleDto.description) role.description = updateRoleDto.description;

    if (updateRoleDto.permissions) {
      role.permissions = await this.permissionService.findByIds(
        updateRoleDto.permissions,
      );
    }

    return this.roleRepository.save(role);
  }

  async remove(id: number): Promise<void> {
    await this.roleRepository.delete(id);
  }
}
