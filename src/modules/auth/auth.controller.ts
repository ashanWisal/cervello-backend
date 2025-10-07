import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { AuthService } from './auth.service';
import { ValidateOtpDto } from '../otp/dtos/validate-otp.dto';
import { OtpService } from '../otp/otp.service';
import { OtpTypeEnum } from '@shared/enums/otp-type.enum';
import { Public } from '@app/shared/decorators/user-access.decorators';
import { JwtAuthGuard } from './gaurds/auth.gaurd';
import { GetUser } from '@app/shared/decorators/get-user.decorator';
import { User } from '../user/entities/user.entity';
import { ChangePasswordDto } from './dto/change-password.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly otpService: OtpService,
  ) {}

  @Public()
  @Post('login')
  async login(@Body() loginDto: { email: string; password: string }) {
    console.log('Login DTO:', loginDto);
    const { email, password } = loginDto;
    return this.authService.login(email, password);
  }

  @Public()
  @Post('signup')
  async signup(@Body() signupDto: CreateUserDto) {
    return this.authService.register(signupDto);
  }

  @Public()
  @Post('activate-account')
  async validateOtp(@Body() body: ValidateOtpDto) {
    const { code, type, email, userId } = body;
    return this.authService.activateAccount(code, type, email, userId);
  }

  @Public()
  @Post('resend-activation-code')
  async resendActivationCode(
    @Body() body: { email: string; type: OtpTypeEnum; userId?: number },
  ) {
    const { email, type, userId } = body;
    return this.authService.resendActivationCode(email, type, userId);
  }

  @Public()
  @Post('forgot-password')
  async forgotPassword(@Body() forgotPasswordDto: { email: string }) {
    const { email } = forgotPasswordDto;
    return this.authService.forgotPassword(email);
  }

  @Public()
  @Post('reset-password')
  async resetPassword(
    @Body()
    body: {
      email: string;
      otpCode: string;
      newPassword: string;
      confirmPassword: string;
    },
  ) {
    return this.authService.resetPassword(
      body.email,
      body.otpCode,
      body.newPassword,
      body.confirmPassword,
    );
  }

  @Public()
  @Post('refresh')
  async refresh(@Body() body: { refresh_token: string }) {
    return this.authService.refreshToken(body.refresh_token);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  async changePassword(
    @GetUser() user: User,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(user.id, changePasswordDto);
  }
}
