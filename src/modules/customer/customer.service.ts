import { Injectable } from '@nestjs/common';
import { Customer } from './entities/customer.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCustomerDto } from './dto/create-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}
  async create(
    createCustomerDto: CreateCustomerDto,
    { user_id }: { user_id: number },
  ) {
    const billingLocation = createCustomerDto.billing_same_as_location
      ? createCustomerDto.location
      : createCustomerDto.billing_location;

    const customer = this.customerRepository.create({
      ...createCustomerDto,
      billing_location: billingLocation,
      user: { id: user_id },
    });
    const savedCustomer = await this.customerRepository.save(customer);
    return savedCustomer;
  }

  async findAll(): Promise<Customer[]> {
    return this.customerRepository.find({
      relations: ['user', 'role'],
    });
  }

  async findOne(id: number): Promise<Customer> {
    return this.customerRepository.findOne({ where: { id } });
  }

  async update(id: number, customer: Partial<Customer>): Promise<Customer> {
    await this.customerRepository.update(id, customer);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.customerRepository.delete(id);
  }
}
