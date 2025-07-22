import { TableAlias } from '@database/enums/table-alias.enum';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { ShipmentOrderFilterDto } from '../shipment/dtos/shipment-order-filter.dto';
import { ShipmentOrderService } from '../shipment/services/shipment-order.service';
import { ShipmentService } from '../shipment/services/shipment.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { QuoteAcceptReject } from './dto/quote-accept-reject.dto';
import { Customer } from './entities/customer.entity';
import { UpdateCustomerDto } from './dto/update.customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly authService: AuthService,
    private readonly shipmentService: ShipmentService,
    private readonly shipmentOrderService: ShipmentOrderService,
  ) {}

  private queryBuilder(): SelectQueryBuilder<Customer> {
    return this.customerRepository.createQueryBuilder(TableAlias.CUSTOMER);
  }

  async create(dto: CreateCustomerDto) {
    if (!dto.user) {
      throw new BadRequestException('User data is required to create Customer');
    }

    const createdUser = await this.authService.register(dto.user);

    const entity = this.customerRepository.create({
      user: { id: createdUser.id },
    });

    console.log('entity before save:', entity);

    const customer = await this.customerRepository.save(entity);
    return { user: createdUser, customer };
  }

  async findAll(): Promise<Customer[]> {
    return await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.CUSTOMER}.user`, 'user')
      .leftJoinAndSelect('user.role', 'role')
      .getMany();
  }

  async acceptOrReject(id: number, dto: QuoteAcceptReject) {
    return await this.shipmentService.acceptOrReject(id, dto);
  }

  async findOne(id: number): Promise<Customer> {
    return await this.queryBuilder()
      .leftJoinAndSelect(`${TableAlias.CUSTOMER}.user`, 'user')
      .leftJoinAndSelect(`user.role`, 'role')
      .where(`${TableAlias.CUSTOMER}.id = :id`, { id })
      .getOne();
  }

  // async update(id: number, customer: UpdateCustomerDto): Promise<Customer> {
  //   const entity = await this.queryBuilder()
  //     .where(`${TableAlias.CUSTOMER}.id = :id`, { id })
  //     .getOne();

  //   if (!entity) {
  //     throw new NotFoundException('Customer not found');
  //   }

  //   const updated = Object.assign(entity, customer);
  //   return await this.customerRepository.save(updated);
  // }

  async update(id: number, customer: UpdateCustomerDto): Promise<Customer> {
    const entity = await this.customerRepository.findOne({
      where: { user_id: id },
    });

    if (!entity) {
      throw new NotFoundException('Customer not found');
    }

    const updated = Object.assign(entity, customer);
    return await this.customerRepository.save(updated);
  }

  async remove(id: number): Promise<void> {
    await this.customerRepository.delete(id);
  }

  async getCustomer(id: number): Promise<Customer> {
    return await this.customerRepository.findOneBy({ user_id: id });
  }
  async getCustomerShipment(dto: ShipmentOrderFilterDto) {
    return await this.shipmentOrderService.findAll(dto);
  }
}
