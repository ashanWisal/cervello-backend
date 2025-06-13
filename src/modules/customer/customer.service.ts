import { TableAlias } from '@database/enums/table-alias.enum';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { Customer } from './entities/customer.entity';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Customer> {
    return this.customerRepository.createQueryBuilder(TableAlias.CUSTOMER);
  }

  async create(dto: CreateCustomerDto) {
    const billingLocation = dto.billing_same_as_location
      ? dto.location
      : dto.billing_location;

    const entity = this.customerRepository.create({
      ...dto,
      billing_location: billingLocation,
      user: { id: dto.user_id },
    });
    const customer = await this.customerRepository.save(entity);
    return customer;
  }

  async findAll(): Promise<Customer[]> {
    return await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.CUSTOMER}.user`, 'user')
      .leftJoinAndSelect(`${TableAlias.CUSTOMER}.role`, 'role')
      .getMany();
  }

  async findOne(id: number): Promise<Customer> {
    return await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.CUSTOMER}.user`, 'user')
      .leftJoinAndSelect(`${TableAlias.CUSTOMER}.role`, 'role')
      .where(`${TableAlias.CUSTOMER}.id = :id`, { id })
      .getOne();
  }

  async update(id: number, customer: Partial<Customer>): Promise<Customer> {
    const entity = this.queryBuilder()
      .where(`${TableAlias.CUSTOMER}.id = :id`, { id })
      .getOne();

    if (!entity) {
      throw new NotFoundException('Customer not found');
    }

    const updated = Object.assign(entity, customer);
    return await this.customerRepository.save(updated);
  }

  async remove(id: number): Promise<void> {
    await this.customerRepository.delete(id);
  }
}
