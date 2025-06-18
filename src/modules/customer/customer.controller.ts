import {
  Delete,
  Get,
  Param,
  Put,
  Body,
  Controller,
  Post,
} from '@nestjs/common';
import { CustomerService } from './customer.service';
import { Customer } from './entities/customer.entity';
import { Public } from '@app/shared/decorators/user-access.decorators';

@Controller('customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}
  @Post()
  @Public()
  create(@Body() dto: any) {
    return this.customerService.create(dto);
  }

  @Get()
  findAll(): Promise<Customer[]> {
    return this.customerService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<Customer> {
    return this.customerService.findOne(+id);
  }

  @Put(':id')
  async update(
    @Param('id') id: number,
    @Body() customer: Partial<Customer>,
  ): Promise<Customer> {
    return this.customerService.update(+id, customer);
  }

  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    return this.customerService.remove(+id);
  }
}
