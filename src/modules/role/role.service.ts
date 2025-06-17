import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Role } from './entities/role.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { CreateRoleDto } from './dto/create-role.dto';
import { PermissionService } from './permission.service';
import { UpdateRoleDto } from './dto/update-role.dto';
import { TableAlias } from '@app/database/enums/table-alias.enum';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly permissionService: PermissionService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Role> {
    return this.roleRepository.createQueryBuilder(TableAlias.ROLE);
  }
  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const { name, description, permissions } = createRoleDto;

    const isUnique = await this.checkUniqueRoleName(name);
    if (!isUnique) {
      throw new BadRequestException(`Role with name '${name}' already exists`);
    }

    const permissionEntities =
      await this.permissionService.findByIds(permissions);

    const role = this.roleRepository.create({
      name: name as UserRoleEnum,
      description,
      permissions: permissionEntities,
    });
    return this.roleRepository.save(role);
  }
  async getRole(roleName: UserRoleEnum): Promise<Role | null> {
    return await this.queryBuilder()
      .where('role.name = :name', { name: roleName })
      .getOne();
  }

  async findAll(): Promise<Role[]> {
    return this.queryBuilder()
      .leftJoinAndSelect(`role.${TableAlias.PERMISSION}`, 'permission')
      .getMany();
  }

  async findOne(id: number): Promise<Role> {
    return this.queryBuilder()
      .leftJoinAndSelect(`role.${TableAlias.PERMISSION}`, 'permission')
      .where('role.id = :id', { id })
      .getOneOrFail();
  }

  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    let role = await this.queryBuilder()
      .where('role.id = :id', { id })
      .getOne();

    if (!role) {
      role = new Role();
    }

    if (updateRoleDto.name) {
      const isUnique = await this.checkUniqueRoleName(updateRoleDto.name);
      if (!isUnique && role.name !== updateRoleDto.name) {
        throw new Error('Role name must be unique');
      }
      role.name = updateRoleDto.name as UserRoleEnum;
    }

    if (updateRoleDto.description) {
      role.description = updateRoleDto.description;
    }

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

  async checkUniqueRoleName(name: string): Promise<boolean> {
    const role = await this.getRole(name as UserRoleEnum);
    return !role;
  }
}
