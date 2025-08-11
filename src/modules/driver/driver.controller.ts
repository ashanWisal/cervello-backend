import { GetUser } from '@app/shared/decorators/get-user.decorator';
import {
  AdminAndManager,
  CervelloPartners,
  DriverOnly,
  Public,
} from '@app/shared/decorators/user-access.decorators';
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
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { User } from '../user/entities/user.entity';
import { DriverService } from './driver.service';
import { AcceptRejectInviteDto } from './dtos/accept-reject-invite.dto';
import { CreateDriverDto } from './dtos/create.driver.dto';
import { FindAllDriverFilterDto } from './dtos/find.driver.filter.dto';
import { OrderAssignedFilters } from './dtos/order-assigned.dto';
import { CreateOwnerOperatorDriverDto } from './dtos/owner-operator-driver.dto';

@Controller('drivers')
export class DriverController {
  constructor(private readonly driverServie: DriverService) {}

  // Only for drivers who will register themseleves from outside of the portal
  // @Post('add-driver')
  // @Public()
  // async addDriver(@Body() body: CreateDriverDto) {
  //   return this.driverServie.createDriver(body);
  // }

  @Post('add-driver')
  @Public()
  @UseInterceptors(FilesInterceptor('files'))
  async addDriver(
    @Body() body: CreateDriverDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.driverServie.createDriver(body, files);
  }

  // When driver is being created from the portal inside
  @Post()
  @DriverOnly()
  async create(
    @GetUser() user: User,
    @Body() body: CreateOwnerOperatorDriverDto,
  ) {
    return this.driverServie.createOwnerOperatorDriver(user, body);
  }

  // When driver is being created from the portal inside

  // @Post('create-truck')
  // @CervelloPartners()
  // @AdminAndManagerWithHr()
  // async createTruck(@Body() body: CreateDriverDto) {
  //   return this.driverServie.createDriver(body);
  // }
  // @Post('create-truck')
  // @CervelloPartners()
  // @AdminAndManagerWithHr()
  // async createTruck(@Body() body: CreateDriverDto) {
  //   return this.driverServie.createDriver(body);
  // }

  @Patch('accept-reject-invite/:shipment_order_id')
  @CervelloPartners()
  @AdminAndManager()
  async acceptRejectOrder(
    @Param('shipment_order_id') shipment_order_id: number,
    @Body() body: AcceptRejectInviteDto,
  ) {
    return this.driverServie.acceptRejectOrder(shipment_order_id, body);
  }

  @Get()
  async findAll(@Query() filterDto: FindAllDriverFilterDto) {
    return this.driverServie.findAll(filterDto);
  }

  @Get('shipments')
  async findAllShipments(@Query() filterDto: OrderAssignedFilters) {
    return this.driverServie.findAllShipments(filterDto);
  }

  @Get('single-order-details/:id')
  async singleOrderDetails(@Param('id') id: string) {
    return this.driverServie.singleOrderDetails(id);
  }

  @Put(':id')
  async update(@Param('id') id: string) {
    return `This action updates driver #${id}`;
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return `This action removes driver #${id}`;
  }
}
