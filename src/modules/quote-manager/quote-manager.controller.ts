import { GetUser } from '@app/shared/decorators/get-user.decorator';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  AdminOnly,
  HROnly,
  QuoteManagerOnly,
} from '@shared/decorators/user-access.decorators';
import { Shipment } from '../shipment/entities/shipment.entity';
import { User } from '../user/entities/user.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { CreateQuoteManagerDto } from './dtos/create-quote-manager.dto';
import { QuoteAmountDto } from './dtos/quote-amount.dto';
import { RegionFilterShipmentDto } from './dtos/region-shipments-filter.dto';
import { UpdateQuoteManagerDto } from './dtos/update-quote-manager.dto';
import { QuoteManager } from './entities/quote-manager.entity';
import { QuoteManagerService } from './quote-manager.service';
import { ShipmentOrderFilterDto } from '../shipment/dtos/shipment-order-filter.dto';
import { AssignDispatcherDto } from '../dispatcher/dtos/assign-dispatcher.dto';
import { ShipmentOrder } from '../shipment/entities/shipment-order.entity';
import { GenerateInvoiceDto } from './dtos/generate-invoice.dto';
import { FindAllDriverFilterDto } from '../driver/dtos/find.driver.filter.dto';
import { DriverService } from '../driver/driver.service';
import { TruckService } from '../truck/truck.service';
import { TruckFilterDto } from '../truck/dtos/trucks.filter.dto';

ApiTags('quote-managers');
@Controller('quote-managers')
export class QuoteManagerController {
  constructor(
    private readonly quoteManagerService: QuoteManagerService,
    private readonly driverService: DriverService,
    protected readonly truckService: TruckService,
  ) {}

  @Post()
  @AdminOnly()
  @HROnly()
  async create(@Body() dto: CreateQuoteManagerDto): Promise<QuoteManager> {
    return await this.quoteManagerService.create(dto);
  }

  @QuoteManagerOnly()
  @Patch('send-quotation/:id')
  async sendQuotation(
    @GetUser() loggedInUser: User,
    @Param('id') id: number,
    @Body() { quote_amount }: QuoteAmountDto,
  ): Promise<Shipment> {
    return this.quoteManagerService.createQuotation(
      id,
      quote_amount,
      loggedInUser,
    );
  }

  @Get('all')
  async findAll(
    @GetUser() { region_id, role }: User,
    @Query() query: RegionFilterShipmentDto,
  ): Promise<QuoteManager[]> {
    return await this.quoteManagerService.findAll({
      ...query,
      region_id,
      role: role.name as UserRoleEnum,
    });
  }

  @Get('shipment-orders')
  async getShipmentOrder(@Query() dto: ShipmentOrderFilterDto) {
    return await this.quoteManagerService.getShipmentOrder(dto);
  }

  @Get('drivers')
  async getDrivers(@Query() query: FindAllDriverFilterDto) {
    return await this.driverService.findAll({
      ...query,
    });
  }

  @Get('trucks')
  async getTrucks(@Query() filterDto: TruckFilterDto) {
    return await this.truckService.findAll(filterDto);
  }

  @Get('details/:id')
  async findOne(@Param('id') id: string): Promise<QuoteManager> {
    return await this.quoteManagerService.findOne(+id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateQuoteManagerDTo: UpdateQuoteManagerDto,
  ): Promise<QuoteManager> {
    return this.quoteManagerService.update(+id, updateQuoteManagerDTo);
  }

  @Patch('assign-dispatcher/:id')
  async allocateDispatcher(
    @Param('id') id: number,
    @Body() dto: AssignDispatcherDto,
  ): Promise<ShipmentOrder> {
    return this.quoteManagerService.assignDispatcher(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.quoteManagerService.remove(+id);
  }

  @Get('stats')
  async getDashboard(@GetUser() user: any) {
    return await this.quoteManagerService.getDashboardSummary(user);
  }

  @Patch('shipment-order/:id/generate-invoice')
  async generateInvoice(
    @Param('id') id: number,
    @Body() dto: GenerateInvoiceDto,
  ) {
    return await this.quoteManagerService.generateInvoice(id, dto);
  }
}
