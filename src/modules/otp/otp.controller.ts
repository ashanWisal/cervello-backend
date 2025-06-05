import { Public } from '@app/shared/decorators/user.access.decorators';
import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OtpService } from './otp.service';
import { ValidateOtpDto } from './dtos/validate-otp.dto';

@ApiTags('otp')
@Controller('otp')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  @Public()
  @Post('resend-otp')
  async resendOtp(@Body() body: ValidateOtpDto) {
    const { email, type, userId } = body;
    return this.otpService.resendOtp(email, type, userId);
  }
}
