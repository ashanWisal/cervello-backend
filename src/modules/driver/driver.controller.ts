import { GetUser } from '@app/shared/decorators/get-user.decorator';
import {
  AdminAndManager,
  CervelloPartners,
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
import { FindAllDriverFilterDto } from './dtos/find.driver.filter.dto';
import { OrderAssignedFilters } from './dtos/order-assigned.dto';
import { CreateOwnerOperatorDriverDto } from './dtos/owner-operator-driver.dto';
import { AssignDriverTruckDto } from './dtos/assign-driver-truck.dto';
import { RegisterDriverDto } from './dtos/register-driver.dto';
import { UpdateDriverDto } from './dtos/update-driver.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

@ApiTags('drivers')
@Controller('drivers')
export class DriverController {
  constructor(private readonly driverServie: DriverService) {}

  // Only for drivers who will register themseleves from outside of the portal
  @Post('add-driver-prev')
  @Public()
  @UseInterceptors(FilesInterceptor('files'))
  async addDriver(
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    try {
      const result = await this.driverServie.createDriver(body, files);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Streamlined driver registration endpoint
  @Post('add-driver')
  @Public()
  async registerDriver(@Body() registerDriverDto: RegisterDriverDto) {
    try {
      const result = await this.driverServie.registerDriver(registerDriverDto);
      return {
        success: true,
        message: 'Driver registered successfully',
        data: result,
      };
    } catch (error) {
      throw error;
    }
  }

  // When driver is being created from the portal inside
  @Post()
  @CervelloPartners()
  async create(
    @GetUser() user: User,
    @Body() body: CreateOwnerOperatorDriverDto,
  ) {
    return this.driverServie.createOwnerOperatorDriver(user, body);
  }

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
  async findAll(
    @Query() filterDto: FindAllDriverFilterDto,
    @GetUser() user: User,
  ) {
    return this.driverServie.findAll(filterDto, user);
  }

  @Get('shipments')
  async findAllShipments(@Query() filterDto: OrderAssignedFilters) {
    return this.driverServie.findAllShipments(filterDto);
  }

  @Get('stats')
  @CervelloPartners()
  async getOwnerOperatorStats(@GetUser() user: User) {
    return this.driverServie.getOwnerOperatorStats(user);
  }

  @Get('driver-details/:id')
  async findOne(@Param('id') id: number) {
    return this.driverServie.findOne(+id);
  }

  @Get('single-order-details/:id')
  async singleOrderDetails(@Param('id') id: string) {
    return this.driverServie.singleOrderDetails(id);
  }

  @Get(':id/shipment-orders')
  async getDriverShipmentOrders(@Param('id') id: number) {
    return this.driverServie.getDriverShipmentOrders(id);
  }

  @Patch('assign-driver-truck/:id')
  async assignDriverandTruck(
    @GetUser() user: User,
    @Param('id') id: number,
    @Body() dto: AssignDriverTruckDto,
  ) {
    return this.driverServie.assignDriverandTruck(user, id, dto);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update driver data',
    description:
      'Comprehensive endpoint to update driver data including user information, license details, and driver-specific fields. Supports partial updates - only provided fields will be updated.',
  })
  @ApiParam({
    name: 'id',
    description: 'Driver ID',
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Driver data updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid data or driver not found',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
  })
  async updateDriverData(
    @Param('id') id: number,
    @Body() updateDriverDto: UpdateDriverDto,
  ) {
    try {
      const updatedDriver = await this.driverServie.updateDriverData(
        id,
        updateDriverDto,
      );

      return {
        success: true,
        message: 'Driver data updated successfully',
        data: updatedDriver,
      };
    } catch (error) {
      throw error;
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return `This action removes driver #${id}`;
  }
}
