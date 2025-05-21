import { Body, Controller, Post } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/cretae-customer.dto';
import { Customer } from './entities/customer.entity';

@Controller('customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  async create(
    @Body() createCustomerDto: CreateCustomerDto,
  ): Promise<{ message: string; customer: Customer }> {
    const { customer } = await this.customerService.create(createCustomerDto);

    return {
      message: 'Customer registered successfully',
      customer,
    };
  }
}
