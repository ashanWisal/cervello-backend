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
import { CreateCustomerDto } from './dto/create-customer.dto';
import { GetUser } from '@app/shared/decorators/get.user.decorator';
import { CustomerOnly } from '@app/shared/helpers/roles.access';
import { User } from '../user/entities/user.entity';

@Controller('customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Post()
  @CustomerOnly()
  create(@Body() dto: CreateCustomerDto, @GetUser() user: User) {
    return this.customerService.create({ ...dto, user_id: user.id });
  }

  @Get()
  findAll() {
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
