// otp.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { OtpTypeEnum } from '@app/shared/enums/otp-type.enum';
import { OtpEntity } from './entities/otp.entity';
import { OtpUtil } from '@app/shared/helpers/otp.util';

@Injectable()
export class OtpService {
  constructor(
    @InjectRepository(OtpEntity)
    private otpRepository: Repository<OtpEntity>,
    private readonly otpUtil: OtpUtil,
  ) {}

  async generateOtpCode() {
    const otpCode = this.otpUtil.generateOtp();
    const expiryTime = new Date();
    expiryTime.setMinutes(expiryTime.getMinutes() + 10);
    return { otpCode, expiryTime };
  }

  async generateOtp(user: User, type: OtpTypeEnum) {
    // Create a new OTP if it doesn't exist
    if (!user.email) {
      throw new Error('User email is required to generate OTP');
    }

    const { otpCode, expiryTime } = await this.generateOtpCode();

    // if the otp already exists for the user, update it
    const existingOtp = await this.otpRepository.findOne({
      where: {
        email: user.email,
        otp_type: type,
        is_otp_used: false,
      },
      order: { created_at: 'DESC' },
    });
    if (existingOtp) {
      existingOtp.otp_code = otpCode;
      existingOtp.otp_expiry_time = expiryTime;
      return this.otpRepository.save(existingOtp);
    }

    const otp = this.otpRepository.create({
      user,
      email: user.email,
      otp_type: type,
      otp_code: otpCode,
      otp_expiry_time: expiryTime,
      is_otp_used: false,
    });

    return this.otpRepository.save(otp);
  }

  async resendOtp(
    email: string,
    type: OtpTypeEnum,
    userId?: number,
  ): Promise<OtpEntity> {
    try {
      const { otpCode, expiryTime } = await this.generateOtpCode();
      console.log(
        `Resending OTP: ${otpCode} for type: ${type} to email: ${email} and userId: ${userId}`,
      );
      const existingOtp = await this.otpRepository.findOne({
        where: {
          ...(userId ? { user: { id: userId } } : { email: email }),
          otp_type: type,
        },
        order: { created_at: 'DESC' },
      });
      console.log(
        `Existing OTP found: ${existingOtp ? existingOtp.otp_code : 'None'}`,
      );
      if (existingOtp) {
        console.log(`OTP not Expired: ${existingOtp.otp_code}`);
        existingOtp.otp_code = otpCode;
        existingOtp.otp_expiry_time = expiryTime;
        existingOtp.is_otp_used = false;
        return this.otpRepository.save(existingOtp);
      }
    } catch (error) {
      throw new Error(`Error resending OTP: ${error.message}`);
    }
  }

  async validateOtp(
    code: string,
    type: OtpTypeEnum,
    email: string,
    userId?: number,
  ) {
    try {
      const otp = await this.otpRepository.findOne({
        where: {
          ...(userId ? { user: { id: userId } } : { email: email }),
          otp_type: type,
          otp_code: code,
          is_otp_used: false,
        },
        order: { created_at: 'DESC' },
      });

      if (!otp) {
        throw new Error('Invalid OTP');
      }

      if (otp.isExpired()) {
        throw new Error('OTP has expired');
      }

      otp.is_otp_used = true;
      return await this.otpRepository.save(otp);
    } catch (error) {
      throw new Error(`Error validating OTP: ${error.message}`);
    }
  }

  //   async cleanupExpiredOtps(): Promise<void> {
  //     await this.otpRepository
  //       .createQueryBuilder()
  //       .delete()
  //       .where('otp_expiry_time < :now', { now: new Date() })
  //       .execute();
  //   }
}
