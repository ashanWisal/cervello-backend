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
import {
  FilesInterceptor,
  AnyFilesInterceptor,
} from '@nestjs/platform-express';
import { User } from '../user/entities/user.entity';
import { DriverService } from './driver.service';
import { AcceptRejectInviteDto } from './dtos/accept-reject-invite.dto';
import { FindAllDriverFilterDto } from './dtos/find.driver.filter.dto';
import { OrderAssignedFilters } from './dtos/order-assigned.dto';
import { CreateOwnerOperatorDriverDto } from './dtos/owner-operator-driver.dto';
import { AssignDriverTruckDto } from './dtos/assign-driver-truck.dto';
import { RegisterDriverDto } from './dtos/register-driver.dto';
import { UpdateDriverDto } from './dtos/update-driver.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiConsumes,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('drivers')
@Controller('drivers')
export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  // Only for drivers who will register themseleves from outside of the portal
  @Post('add-driver-prev')
  @Public()
  @UseInterceptors(FilesInterceptor('files'))
  async addDriver(
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    try {
      const result = await this.driverService.createDriver(body, files);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Streamlined driver registration endpoint
  @Post('add-driver')
  @Public()
  @ApiOperation({
    summary: 'Register a new driver',
    description:
      'Public endpoint for streamlined driver registration. Allows drivers to self-register from outside the portal. Creates both a user account and driver profile in a single request. Supports W2 employees, Owner Operators, and Lease Own drivers. No authentication required.',
  })
  @ApiBody({
    type: RegisterDriverDto,
    description:
      'Driver registration data including user information and driver-specific details',
    examples: {
      w2Driver: {
        summary: 'W2 Driver Registration',
        description: 'Example for registering a W2 company employee driver',
        value: {
          user: {
            first_name: 'John',
            last_name: 'Doe',
            email: 'john.doe@example.com',
            password: 'SecurePass123!',
            phone_number: '+1234567890',
            region_id: 1,
            role_id: 5,
          },
          driver_type: 'w2',
          additional_data: {
            highest_level_of_education: 'High School',
            mc_number: 'MC123456',
            emergency_contact_number: '+1987654321',
            emergency_contact_relation: 'Spouse',
            is_company_employee: true,
            can_handle_endorsement_hazardous_material: true,
            can_handle_endorsement_tank_vehicles: false,
          },
        },
      },
      ownerOperator: {
        summary: 'Owner Operator Registration',
        description: 'Example for registering an owner operator driver',
        value: {
          user: {
            first_name: 'Jane',
            last_name: 'Smith',
            email: 'jane.smith@example.com',
            password: 'SecurePass123!',
            phone_number: '+1234567890',
            region_id: 1,
            role_id: 6,
          },
          driver_type: 'owner-operator',
          additional_data: {
            highest_level_of_education: 'Bachelor',
            dot_number: 'DOT123456',
            mc_authority_number: 'MC789012',
            federal_id: 'FED123456',
            entity_type: 'individual',
            can_handle_endorsement_hazardous_material: true,
            can_handle_endorsement_tank_vehicles: true,
          },
        },
      },
      leaseOwnDriver: {
        summary: 'Lease Own Driver Registration',
        description:
          'Example for registering a lease-own driver (leases vehicle from company)',
        value: {
          user: {
            first_name: 'Michael',
            last_name: 'Johnson',
            email: 'michael.johnson@example.com',
            password: 'SecurePass123!',
            phone_number: '+1234567890',
            region_id: 1,
            role_id: 7,
          },
          driver_type: 'lease-own',
          additional_data: {
            highest_level_of_education: 'Associate Degree',
            type_of_max_motor_vehicle_record: 'Clean',
            no_of_years_max_motor_vehicle_record: 5,
            is_released_or_failed_drug_test: false,
            is_able_to_Work_in_USA: true,
            is_able_to_Work_abroad: true,
            can_handle_endorsement_hazardous_material: true,
            can_handle_endorsement_tank_vehicles: true,
            can_handle_endorsement_double_type_trailers: true,
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Driver registered successfully',
    schema: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true,
        },
        message: {
          type: 'string',
          example: 'Driver registered successfully',
        },
        data: {
          type: 'object',
          description: 'Created driver object with user relationship',
          properties: {
            id: { type: 'number', example: 1 },
            user_id: { type: 'number', example: 1 },
            driver_type: { type: 'string', example: 'w2' },
            is_active: { type: 'boolean', example: true },
            is_approved: { type: 'boolean', example: false },
            availability_status: { type: 'string', example: 'available' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid data or missing required fields',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example: 'User data is required for driver registration',
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description:
      'Internal server error - Failed to create user or driver record',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 500 },
        message: {
          type: 'string',
          example: 'Failed to register driver',
        },
        error: { type: 'string', example: 'Internal Server Error' },
      },
    },
  })
  async registerDriver(@Body() registerDriverDto: RegisterDriverDto) {
    try {
      const result = await this.driverService.registerDriver(registerDriverDto);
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
    return this.driverService.createOwnerOperatorDriver(user, body);
  }

  // @Post('create-truck')
  // @CervelloPartners()
  // @AdminAndManagerWithHr()
  // async createTruck(@Body() body: CreateDriverDto) {
  //   return this.driverService.createDriver(body);
  // }

  @Patch('accept-reject-invite/:shipment_order_id')
  @CervelloPartners()
  @AdminAndManager()
  async acceptRejectOrder(
    @Param('shipment_order_id') shipment_order_id: number,
    @Body() body: AcceptRejectInviteDto,
  ) {
    return this.driverService.acceptRejectOrder(shipment_order_id, body);
  }

  @Get()
  async findAll(
    @Query() filterDto: FindAllDriverFilterDto,
    @GetUser() user: User,
  ) {
    return this.driverService.findAll(filterDto, user);
  }

  @Get('all-drivers')
  @ApiOperation({
    summary: 'Get all drivers',
    description:
      'Retrieves all active and verified drivers. Optionally filter by driver_type (w2, owner-operator, lease-own). If driver_type is "all" or not provided, returns all drivers.',
  })
  @ApiQuery({
    name: 'driver_type',
    required: false,
    description:
      'Filter by driver type (w2, owner-operator, lease-own). Use "all" or omit to get all drivers.',
    example: 'w2',
  })
  @ApiResponse({
    status: 200,
    description: 'List of drivers retrieved successfully',
  })
  async findAllDrivers(@Query('driver_type') driver_type?: string) {
    return this.driverService.findAllDrivers(driver_type);
  }

  @Get('shipments')
  async findAllShipments(@Query() filterDto: OrderAssignedFilters) {
    return this.driverService.findAllShipments(filterDto);
  }

  @Get('stats')
  @CervelloPartners()
  async getOwnerOperatorStats(@GetUser() user: User) {
    return this.driverService.getOwnerOperatorStats(user);
  }

  @Get('driver-details/:id')
  async findOne(@Param('id') id: number) {
    return this.driverService.findOne(+id);
  }

  @Get('single-order-details/:id')
  async singleOrderDetails(@Param('id') id: string) {
    return this.driverService.singleOrderDetails(id);
  }

  @Get(':id/shipment-orders')
  async getDriverShipmentOrders(@Param('id') id: number) {
    return this.driverService.getDriverShipmentOrders(id);
  }

  @Patch('assign-driver-truck/:id')
  async assignDriverandTruck(
    @GetUser() user: User,
    @Param('id') id: number,
    @Body() dto: AssignDriverTruckDto,
  ) {
    return this.driverService.assignDriverandTruck(user, id, dto);
  }

  @Put(':id')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Update driver data with file uploads',
    description:
      'Comprehensive endpoint to update driver data including user information, license details, employment experiences, document uploads, and driver-specific fields. Supports partial updates - only provided fields will be updated. Accepts multipart/form-data for file uploads. Employment experiences can be created, updated, or deleted (experiences not included in the payload will be removed).',
  })
  @ApiParam({
    name: 'id',
    description: 'Driver ID',
    type: Number,
    example: 1,
  })
  @ApiBody({
    description:
      'Update driver data with optional file uploads. All fields are optional. Send as multipart/form-data when uploading files. For nested objects (user, licenses, employment_experiences), send as JSON strings. For file uploads, use the individual file fields (medical_card, cdl_front_image, mvr_doc, etc.) - each field accepts one file.',
    schema: {
      type: 'object',
      properties: {
        // Nested JSON objects
        user: {
          type: 'string',
          description:
            'User data as JSON string (e.g., {"first_name": "John", "last_name": "Doe"})',
          example: '{"first_name": "John", "last_name": "Doe"}',
        },
        licenses: {
          type: 'string',
          description:
            'Licenses array as JSON string. REPLACES all existing licenses - all old licenses will be deleted and new ones created from this array. You can include multiple licenses.',
          example:
            '[{"license_number": "CDL123456", "license_expiry_date": "2026-12-31", "cdl_class_type": "Class A", "license_state": "CA"}, {"license_number": "DL789012", "license_expiry_date": "2027-06-30", "license_state": "TX"}]',
        },
        employment_experiences: {
          type: 'string',
          description:
            'Employment experiences array as JSON string. Experiences not included will be removed.',
          example:
            '[{"id": 1, "company_name": "ABC Transport", "position": "Truck Driver"}]',
        },

        // Driver enum fields
        driver_type: {
          type: 'string',
          enum: ['w2', 'owner-operator', 'lease-own'],
          example: 'w2',
        },
        availability_status: {
          type: 'string',
          enum: ['available', 'unavailable', 'on-trip'],
          example: 'available',
        },
        entity_type: {
          type: 'string',
          enum: ['individual', 'llc', 'corporation'],
          example: 'individual',
        },

        // String fields - Identification & Registration
        dot_number: { type: 'string', example: 'DOT123456' },
        mc_number: { type: 'string', example: 'MC654321' },
        ddb_number: { type: 'string', example: 'DDB123456' },
        mc_authority_number: { type: 'string', example: 'MCA987654' },
        scae: { type: 'string', example: 'SCAC' },
        fedral_id: { type: 'string', example: '12-3456789' },
        surety_company: { type: 'string', example: 'ABC Surety Co.' },
        police_number: { type: 'string', example: 'POL123456' },
        business_registration_number: {
          type: 'string',
          example: 'BRN123456789',
        },
        operating_authority_number: { type: 'string', example: 'OAN987654321' },
        company_name: { type: 'string', example: 'ABC Trucking Inc.' },
        insurance_provider: { type: 'string', example: 'ABC Insurance Co.' },
        fuel_tax_registration: { type: 'string', example: 'FTR123456' },
        authority_number: { type: 'string', example: 'AUTH789012' },
        national_id: { type: 'string', example: 'NID345678' },

        // String fields - Personal Information
        emergency_contact_name: { type: 'string', example: 'Jane Doe' },
        emergency_contact_number: { type: 'string', example: '+1234567890' },
        emergency_contact_relation: { type: 'string', example: 'Spouse' },
        highest_level_of_education: { type: 'string', example: 'High School' },
        type_of_max_motor_vehicle_record: { type: 'string', example: 'Clean' },
        equipment_experience: {
          type: 'string',
          example:
            '5 years of experience with flatbed trailers and refrigerated trucks',
        },

        // Date field
        medical_card_expiry: { type: 'string', example: '2025-12-31' },

        // Number fields
        no_of_years_max_motor_vehicle_record: { type: 'number', example: 5 },
        mvr_check: { type: 'number', example: 1, description: '0 or 1' },
        drug_concent_check: {
          type: 'number',
          example: 1,
          description: '0 or 1',
        },

        // Boolean flags - Status
        is_partner: { type: 'boolean', example: false },
        having_sayrate_business: { type: 'boolean', example: false },
        is_released_or_failed_drug_test: { type: 'boolean', example: false },
        is_partner_with_cervello: { type: 'boolean', example: false },
        is_approved: { type: 'boolean', example: true },
        is_company_employee: { type: 'boolean', example: false },
        is_active: { type: 'boolean', example: true },
        is_able_to_Work_in_USA: { type: 'boolean', example: true },
        is_able_to_Work_abroad: { type: 'boolean', example: false },

        // Boolean flags - Endorsement Capabilities
        can_handle_endorsement_hazardous_material: {
          type: 'boolean',
          example: false,
        },
        can_handle_endorsement_tank_vehicles: {
          type: 'boolean',
          example: false,
        },
        can_handle_endorsement_passengers_vehicle: {
          type: 'boolean',
          example: false,
        },
        can_handle_endorsement_school_bus: { type: 'boolean', example: false },
        can_handle_endorsement_double_type_trailers: {
          type: 'boolean',
          example: false,
        },
        can_handle_endorsement_tank_and_hazardous: {
          type: 'boolean',
          example: false,
        },
        can_handle_endorsement_mammal: { type: 'boolean', example: false },
        can_handle_endorsement_automatic: { type: 'boolean', example: false },

        // File upload fields - Upload actual files here (not paths)
        insurance_proof: {
          type: 'string',
          format: 'binary',
          description: 'Insurance proof document file upload',
        },
        vehicle_registration: {
          type: 'string',
          format: 'binary',
          description: 'Vehicle registration document file upload',
        },
        maintenance_logs: {
          type: 'string',
          format: 'binary',
          description: 'Maintenance logs document file upload',
        },
        lease_agreement: {
          type: 'string',
          format: 'binary',
          description: 'Lease agreement document file upload',
        },
        employment_eligibility_form: {
          type: 'string',
          format: 'binary',
          description: 'Employment eligibility form (I-9) file upload',
        },
        payroll_form: {
          type: 'string',
          format: 'binary',
          description: 'Payroll form (W-4) file upload',
        },
        mvr_doc: {
          type: 'string',
          format: 'binary',
          description: 'Motor Vehicle Record (MVR) document file upload',
        },
        drug_concent_doc: {
          type: 'string',
          format: 'binary',
          description: 'Drug consent document file upload',
        },
        medical_card: {
          type: 'string',
          format: 'binary',
          description: 'Medical card document file upload',
        },
        cdl_front_image: {
          type: 'string',
          format: 'binary',
          description: 'CDL front image file upload',
        },
        cdl_back_image: {
          type: 'string',
          format: 'binary',
          description: 'CDL back image file upload',
        },
        cdl_license_front_image: {
          type: 'string',
          format: 'binary',
          description: 'CDL license front image file upload',
        },
        cdl_license_back_image: {
          type: 'string',
          format: 'binary',
          description: 'CDL license back image file upload',
        },
        license_front_image: {
          type: 'string',
          format: 'binary',
          description: 'License front image file upload (regular license)',
        },
        license_back_image: {
          type: 'string',
          format: 'binary',
          description: 'License back image file upload (regular license)',
        },
      },
    },
    examples: {
      updateWithFiles: {
        summary: 'Update driver with document uploads',
        description:
          'Example showing how to update driver data with file uploads. In Swagger UI, you can upload actual files using the individual file fields (medical_card, cdl_front_image, etc.). Each file field has a "Choose File" button.',
        value: {
          user: '{"first_name": "John", "last_name": "Doe", "phone_number": "+1234567890"}',
          licenses:
            '[{"license_number": "CDL123456", "license_expiry_date": "2026-12-31", "cdl_class_type": "Class A", "license_state": "CA"}, {"license_number": "DL789012", "license_expiry_date": "2027-06-30", "license_state": "TX"}]',
          highest_level_of_education: 'Bachelor',
          is_approved: true,
          can_handle_endorsement_hazardous_material: true,
          // Note: Upload files using the file fields below (medical_card, mvr_doc, etc.)
        },
      },
      updateWithMultipleLicenses: {
        summary: 'Replace all driver licenses',
        description:
          'Example showing how to replace all licenses for a driver. All existing licenses will be deleted and new ones created from the provided array. Note: id fields are ignored as all licenses are recreated.',
        value: {
          licenses:
            '[{"license_number": "CDL123456", "license_expiry_date": "2026-12-31", "cdl_class_type": "Class A", "license_state": "CA"}, {"license_number": "DL789012", "license_expiry_date": "2027-06-30", "license_state": "TX"}]',
          employment_experiences:
            '[{"id": 2, "employer": "ABC Transport", "position": "Truck Driver", "start_date": "2020-01-01", "end_date": "2023-12-31"}]',
        },
      },
      updateWithoutFiles: {
        summary: 'Update driver without files',
        description: 'Example updating only text fields without file uploads',
        value: {
          driver_type: 'w2',
          availability_status: 'available',
          emergency_contact_number: '+1987654321',
          emergency_contact_relation: 'Spouse',
          is_approved: true,
          is_active: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Driver data updated successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: {
          type: 'string',
          example: 'Driver data updated successfully',
        },
        data: {
          type: 'object',
          description:
            'Updated driver object with relations (user, licenses, documents, employment_experiences)',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid data or driver not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example: 'Driver with ID 123 not found',
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 500 },
        message: {
          type: 'string',
          example: 'Failed to update driver data',
        },
        error: { type: 'string', example: 'Internal Server Error' },
      },
    },
  })
  async updateDriverData(
    @Param('id') id: number,
    @Body() updateDriverDto: UpdateDriverDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    try {
      const updatedDriver = await this.driverService.updateDriverData(
        id,
        updateDriverDto,
        files,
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

  @Get(':id')
  @ApiOperation({
    summary: 'Get driver by ID',
    description:
      'Retrieves detailed information about a specific driver by their unique ID. Returns the driver data along with their associated user information. Only returns active, verified, and non-deleted drivers.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique identifier of the driver to retrieve',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Driver retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: {
          type: 'number',
          example: 1,
          description: 'Driver unique identifier',
        },
        user_id: {
          type: 'number',
          example: 5,
          description: 'Associated user ID',
        },
        driver_type: {
          type: 'string',
          enum: ['w2', 'owner-operator', 'lease-own'],
          example: 'w2',
          description: 'Type of driver employment',
        },
        availability_status: {
          type: 'string',
          enum: ['available', 'unavailable', 'on-trip'],
          example: 'available',
          description: 'Current availability status of the driver',
        },
        entity_type: {
          type: 'string',
          enum: ['individual', 'llc', 'corporation'],
          example: 'individual',
          description: 'Business entity type (applicable for owner-operators)',
        },
        is_active: {
          type: 'boolean',
          example: true,
          description: 'Whether the driver is currently active',
        },
        is_approved: {
          type: 'boolean',
          example: true,
          description: 'Whether the driver has been approved by admin',
        },
        is_company_employee: {
          type: 'boolean',
          example: false,
          description: 'Whether the driver is a company employee',
        },
        dot_number: {
          type: 'string',
          example: 'DOT123456',
          description: 'Department of Transportation number',
        },
        mc_number: {
          type: 'string',
          example: 'MC654321',
          description: 'Motor Carrier number',
        },
        emergency_contact_name: {
          type: 'string',
          example: 'Jane Doe',
          description: 'Emergency contact name',
        },
        emergency_contact_number: {
          type: 'string',
          example: '+1234567890',
          description: 'Emergency contact phone number',
        },
        emergency_contact_relation: {
          type: 'string',
          example: 'Spouse',
          description: 'Relationship to emergency contact',
        },
        highest_level_of_education: {
          type: 'string',
          example: 'High School',
          description: 'Highest level of education completed',
        },
        medical_card_expiry: {
          type: 'string',
          format: 'date',
          example: '2025-12-31',
          description: 'Medical card expiration date',
        },
        can_handle_endorsement_hazardous_material: {
          type: 'boolean',
          example: false,
          description: 'Has hazardous materials endorsement',
        },
        can_handle_endorsement_tank_vehicles: {
          type: 'boolean',
          example: false,
          description: 'Has tank vehicles endorsement',
        },
        can_handle_endorsement_double_type_trailers: {
          type: 'boolean',
          example: false,
          description: 'Has double/triple trailers endorsement',
        },
        created_at: {
          type: 'string',
          format: 'date-time',
          example: '2024-01-15T10:30:00Z',
          description: 'Driver creation timestamp',
        },
        updated_at: {
          type: 'string',
          format: 'date-time',
          example: '2024-03-20T14:45:00Z',
          description: 'Last update timestamp',
        },
        user: {
          type: 'object',
          description: 'Associated user information with related data',
          properties: {
            id: { type: 'number', example: 5 },
            first_name: { type: 'string', example: 'John' },
            last_name: { type: 'string', example: 'Doe' },
            email: { type: 'string', example: 'john.doe@example.com' },
            phone_number: { type: 'string', example: '+1234567890' },
            is_active: { type: 'boolean', example: true },
            is_verified: { type: 'boolean', example: true },
            role_id: { type: 'number', example: 5 },
            region_id: { type: 'number', example: 1 },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
            licenses: {
              type: 'array',
              description: 'Array of driver licenses',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'number', example: 1 },
                  license_type: { type: 'string', example: 'CDL' },
                  license_number: { type: 'string', example: 'CDL123456' },
                  license_state: { type: 'string', example: 'CA' },
                  license_country: { type: 'string', example: 'USA' },
                  license_expiry_date: {
                    type: 'string',
                    format: 'date-time',
                    example: '2026-12-31T00:00:00Z',
                  },
                  cdl_class_type: { type: 'string', example: 'Class A' },
                  cdl_experience: { type: 'string', example: '5 years' },
                  endorsements: {
                    type: 'array',
                    items: { type: 'string' },
                    example: ['H', 'N', 'T'],
                  },
                  created_at: { type: 'string', format: 'date-time' },
                  updated_at: { type: 'string', format: 'date-time' },
                },
              },
            },
            documents: {
              type: 'array',
              description: 'Array of uploaded documents',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'number', example: 1 },
                  document_type: {
                    type: 'string',
                    example: 'medical_card',
                  },
                  document_name: { type: 'string', example: 'Medical Card' },
                  document_path: {
                    type: 'string',
                    example: 'uploads/documents/medical_card_123.pdf',
                  },
                  created_at: { type: 'string', format: 'date-time' },
                  updated_at: { type: 'string', format: 'date-time' },
                },
              },
            },
            employment_experiences: {
              type: 'array',
              description: 'Array of employment history',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'number', example: 1 },
                  employer: { type: 'string', example: 'ABC Transport' },
                  position: { type: 'string', example: 'Truck Driver' },
                  start_date: {
                    type: 'string',
                    format: 'date-time',
                    example: '2020-01-01T00:00:00Z',
                  },
                  end_date: {
                    type: 'string',
                    format: 'date-time',
                    example: '2023-12-31T00:00:00Z',
                  },
                  is_present: { type: 'boolean', example: false },
                  country: { type: 'string', example: 'USA' },
                  city: { type: 'string', example: 'Los Angeles' },
                  created_at: { type: 'string', format: 'date-time' },
                  updated_at: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description:
      'Driver not found - Either the driver ID does not exist, or the driver is inactive, unverified, or deleted',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: {
          type: 'string',
          example: 'Driver not found',
        },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid driver ID format',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example: 'Validation failed (numeric string is expected)',
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 500 },
        message: {
          type: 'string',
          example: 'Failed to retrieve driver data',
        },
        error: { type: 'string', example: 'Internal Server Error' },
      },
    },
  })
  async getDriver(@Param('id') id: number) {
    return this.driverService.getDriverById(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return `This action removes driver #${id}`;
  }
}
