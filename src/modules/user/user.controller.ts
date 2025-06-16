import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { JwtAuthGuard } from '../auth/gaurds/auth.gaurd';
import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { AdminOnly, Public } from '@shared/decorators/user-access.decorators';
import { RegionService } from './region.service';

@ApiTags('user')
@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly regionService: RegionService,
  ) {}

  @Public()
  @Get('/get-all-regions')
  async getAllRegions() {
    return this.regionService.getAllRegions();
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<User> {
    return this.userService.findOne(id);
  }

  @AdminOnly()
  @Get()
  async findAll(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Post()
  async create(@Body() user: Partial<User>): Promise<User> {
    return this.userService.create(user);
  }

  @Put(':id')
  async update(
    @Param('id') id: number,
    @Body() user: Partial<User>,
  ): Promise<User> {
    return this.userService.update(id, user);
  }

  @Patch(':id')
  async partialUpdate(
    @Param('id') id: number,
    @Body() user: Partial<User>,
  ): Promise<User> {
    return this.userService.update(id, user);
  }

  // Get the logged-in user from the token
  @UseGuards(JwtAuthGuard)
  @Patch(':id/password')
  async updatePassword(
    @GetUser() user: User,
    @Param('id') id: number,
    @Body()
    body: {
      oldPassword: string;
      newPassword: string;
      confirmPassword: string;
    },
  ): Promise<void> {
    return this.userService.updatePassword(
      user.id,
      body.oldPassword,
      body.newPassword,
      body.confirmPassword,
    );
  }

  @Patch(':id/admin-password')
  async adminUpdatePassword(
    @Param('id') id: number,
    @Body('password') password: string,
  ): Promise<void> {
    return this.userService.adminUpdatePassword(id, password);
  }

  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    return this.userService.remove(id);
  }
}
