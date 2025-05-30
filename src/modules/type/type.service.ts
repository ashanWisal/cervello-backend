// src/shipment/type/type.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTypeDto } from './dto/create-type.dto';
import { Type } from './entities/type.entity';
import { UpdateTypeDto } from './dto/update-type.dto';

@Injectable()
export class TypeService {
  constructor(
    @InjectRepository(Type)
    private typeRepository: Repository<Type>,
  ) {}

  async create(createTypeDto: CreateTypeDto) {
    const { name } = createTypeDto;

    const isUnique = await this.checkUniqueTypeName(name);
    if (!isUnique) {
      throw new BadRequestException(`Type with name '${name}' already exists`);
    }

    const type = this.typeRepository.create(createTypeDto);
    return this.typeRepository.save(type);
  }

  findAll() {
    return this.typeRepository
      .createQueryBuilder('type')
      .leftJoinAndSelect('type.category', 'category')
      .getMany();
  }

  async findOne(id: number) {
    const type = await this.typeRepository
      .createQueryBuilder('type')
      .leftJoinAndSelect('type.category', 'category')
      .where('type.id = :id', { id })
      .getOne();
    if (!type) throw new NotFoundException('Type not found');
    return type;
  }

  async update(id: number, updateTypeDto: UpdateTypeDto) {
    await this.findOne(id);
    await this.typeRepository.update(id, updateTypeDto);
    return this.findOne(id);
  }

  async remove(id: number) {
    const type = await this.findOne(id);
    return this.typeRepository.remove(type);
  }

  async getType(name: string): Promise<Type | null> {
    return await this.typeRepository
      .createQueryBuilder('type')
      .where('type.name = :name', { name })
      .getOne();
  }

  async checkUniqueTypeName(name: string): Promise<boolean> {
    const type = await this.getType(name);
    return !type;
  }
}
