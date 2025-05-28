import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class OtpUtil {
  /**
   * Generate a 6-digit OTP
   */
  generateOtp(): string {
    const otp = crypto.randomInt(100000, 1000000);
    return otp.toString();
  }
}
