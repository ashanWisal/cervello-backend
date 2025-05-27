import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Permission } from './entities/permission.entity';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async findByIds(ids: number[]): Promise<Permission[]> {
    return this.permissionRepository.find({
      where: { id: In(ids) },
    });
  }

  async findAll(): Promise<Permission[]> {
    return this.permissionRepository.find();
  }
}
