import { Injectable } from '@nestjs/common';
import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/cretae-customer.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class CustomerService {
    constructor(
        @InjectRepository(Customer)
        private readonly customerRepository: Repository<Customer>,
      ) {}
    async create(createCustomerDto: CreateCustomerDto): Promise<{customer: Customer}> {
    

        if (createCustomerDto.billing_same_as_location) {
            createCustomerDto.billing_location = createCustomerDto.location;
        }

        const customer = await this.customerRepository.save(
            this.customerRepository.create(createCustomerDto),
        );

        return { customer };
    }
}
