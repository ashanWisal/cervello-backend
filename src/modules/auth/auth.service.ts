import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { comparePassword, hashPassword } from './helpers/password.helper';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { OtpService } from '../otp/otp.service';
import { OtpTypeEnum } from '@shared/enums/otp-type.enum';
import { MailerUtil } from '@shared/helpers/mailer.util';
import { OtpEntity } from '../otp/entities/otp.entity';
import { UserRoleEnum } from '../user/enums/user-roles.enum';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DriverTypeEnum } from '../driver/Enums/driver-type.enum';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private otpService: OtpService,
    private emailSender: MailerUtil,
    private configService: ConfigService,
  ) {}

  /**
   * Get relation configuration based on user role
   */
  private getRoleRelationConfig(roleName: UserRoleEnum): {
    extraRelationKey: string | null;
    relationPropertyName: string | null;
  } {
    let extraRelationKey: string | null = null;
    let relationPropertyName: string | null = null;

    switch (roleName) {
      case UserRoleEnum.SUPER_ADMIN:
        extraRelationKey = 'user.admin';
        relationPropertyName = 'admin';
        break;
      case UserRoleEnum.ADMIN:
        extraRelationKey = 'user.admin';
        relationPropertyName = 'admin';
        break;
      case UserRoleEnum.CUSTOMER:
        extraRelationKey = 'user.customer';
        relationPropertyName = 'customer';
        break;
      case UserRoleEnum.OWNER_OPERATOR:
        extraRelationKey = 'user.driver';
        relationPropertyName = 'driver';
        break;
      case UserRoleEnum.LEASE_OWN:
        extraRelationKey = 'user.driver';
        relationPropertyName = 'driver';
        break;
      case UserRoleEnum.DISPATCHER:
        extraRelationKey = 'user.dispatcher';
        relationPropertyName = 'dispatcher';
        break;
      case UserRoleEnum.QUOTE_MANAGER:
        extraRelationKey = 'user.quote_manager';
        relationPropertyName = 'quote_manager';
        break;
      case UserRoleEnum.HR:
        extraRelationKey = 'user.hr';
        relationPropertyName = 'hr';
        break;
      case UserRoleEnum.W2:
        extraRelationKey = 'user.driver';
        relationPropertyName = 'driver';
        break;
      default:
        extraRelationKey = null;
        relationPropertyName = null;
    }

    return { extraRelationKey, relationPropertyName };
  }

  /**
   * Get user with extra relations and build payload
   */
  private async buildUserPayload(user: any): Promise<any> {
    const { extraRelationKey, relationPropertyName } =
      this.getRoleRelationConfig(user.role.name);

    let userWithExtraRelation = user;
    if (extraRelationKey) {
      userWithExtraRelation = await this.userService.userEntityDetails(
        extraRelationKey,
        user,
      );
    }

    const payload: any = {
      ...user,
      role: user.role?.name || user.role,
      region: user.region?.name || null,
    };

    // Add the extra relation data to payload
    if (relationPropertyName && userWithExtraRelation?.[relationPropertyName]) {
      payload[relationPropertyName] =
        userWithExtraRelation[relationPropertyName];
    }

    return payload;
  }

  async validateUser(email: string, password: string): Promise<any> {
    try {
      const user = await this.userService.findByEmail(email);

      if (!user) {
        throw new UnauthorizedException('Invalid User');
      }

      const isPasswordValid = await comparePassword(password, user.password);

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid Password');
      }

      // Remove password from the returned user object
      const { password: _, ...result } = user;
      console.log(_, result);

      return result;
    } catch (error) {
      throw new UnauthorizedException(error.message || 'Validation failed');
    }
  }

  async login(email: string, password: string) {
    try {
      const user = await this.validateUser(email, password);
      if (!user) throw new UnauthorizedException('Invalid credentials');

      if (!user.is_verified) {
        throw new UnauthorizedException(
          'Please verify your email address before logging in',
        );
      }

      if (!user.is_active) {
        throw new UnauthorizedException(
          'Your account is not active. Please contact support',
        );
      }

      // Build user payload with extra relations
      const payload = await this.buildUserPayload(user);

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>(
          'JWT_REFRESH_TOKEN_EXPIRATION',
          '7d',
        ) as unknown as number, // This is a workaround to fix the type error
      });

      // If the logged in user is driver, then add an extra key to main object, to handle driver dashboard for completing profile
      if (
        Object.values(DriverTypeEnum).includes(payload?.role as DriverTypeEnum)
      ) {
        payload.showDriverDashboard = true;
      } else {
        payload.showDriverDashboard = false;
      }

      return {
        user: payload,
        access_token: accessToken,
        refresh_token: refreshToken,
      };
    } catch (error) {
      throw new UnauthorizedException(error.message || 'Login failed');
    }
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
      const user = await this.userService.findOne(payload.id);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Build user payload with extra relations (same as login)
      const newPayload = await this.buildUserPayload(user);

      const newAccessToken = this.jwtService.sign(newPayload, {
        expiresIn: this.configService.get<string>(
          'JWT_ACCESS_TOKEN_EXPIRATION',
          '15m',
        ) as unknown as number, // This is a workaround to fix the type error
      });
      const newRefreshToken = this.jwtService.sign(newPayload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>(
          'JWT_REFRESH_TOKEN_EXPIRATION',
          '7d',
        ) as unknown as number, // This is a workaround to fix the type error
      });

      return {
        user: newPayload,
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
      };
    } catch (error) {
      console.error('❌ Refresh token error:', error.message);
      console.error('❌ Error details:', error);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async register(createUserDto: CreateUserDto) {
    try {
      const existingUser = await this.userService.findByEmail(
        createUserDto?.email,
      );

      if (existingUser) {
        throw new UnauthorizedException('User already exists');
      }

      const newUser = await this.userService.register(createUserDto);

      // Check if the user role requires email verification
      // Skip verification for driver-related roles (LEASE_OWN, OWNER_OPERATOR, W2)
      const skipVerificationRoles = [
        UserRoleEnum.LEASE_OWN,
        UserRoleEnum.OWNER_OPERATOR,
        UserRoleEnum.W2,
      ];

      const shouldSendVerificationEmail =
        newUser.role.name && !skipVerificationRoles.includes(newUser.role.name);
      if (shouldSendVerificationEmail) {
        const otpCode = await this.otpService.generateOtp(
          newUser,
          OtpTypeEnum.EMAIL_VERIFICATION,
        );

        await this.emailSender.sendMail(newUser.email, otpCode.otp_code);
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password: _, ...result } = newUser;

      return result;
    } catch (error) {
      throw new UnauthorizedException(error.message || 'Registration failed');
    }
  }

  async activateAccount(
    code: string,
    type: OtpTypeEnum,
    email: string,
    userId?: number,
  ): Promise<{ message: string }> {
    try {
      const otp: OtpEntity = await this.otpService.validateOtp(
        code,
        type,
        email,
        userId,
      );
      await this.userService.activateUser(otp.email);
      return { message: 'Account activated successfully' };
    } catch (error) {
      throw new UnauthorizedException(error.message || 'Activation failed');
    }
  }

  async resendActivationCode(
    email: string,
    type: OtpTypeEnum,
    userId?: number,
  ) {
    try {
      const user = await this.userService.findByEmail(email);
      if (!user) {
        throw new UnauthorizedException('User with this email does not exist');
      }
      const otp = await this.otpService.resendOtp(email, type, userId);
      return await this.emailSender.sendMail(user.email, otp.otp_code);

      //  { message: 'Activation code resent successfully' };
    } catch (error) {
      throw new UnauthorizedException(
        error.message || 'Resend activation code failed',
      );
    }
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    try {
      const user = await this.userService.findByEmail(email);

      if (!user) {
        throw new UnauthorizedException('User with this email does not exist');
      }

      // Generate OTP for password reset (same as email verification)
      const otpCode = await this.otpService.generateOtp(
        user,
        OtpTypeEnum.PASSWORD_RESET,
      );

      // Send email with reset link containing OTP
      await this.emailSender.sendPasswordResetMail(
        user.email,
        otpCode.otp_code,
      );

      return { message: 'Password reset link sent to your email' };
    } catch (error) {
      throw new UnauthorizedException(
        error.message || 'Forgot password failed',
      );
    }
  }

  async resetPassword(
    email: string,
    otpCode: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<{ message: string }> {
    try {
      // Validate OTP first
      await this.otpService.validateOtp(
        otpCode,
        OtpTypeEnum.PASSWORD_RESET,
        email,
      );

      // Reset password using existing method
      await this.userService.resetPassword(email, newPassword, confirmPassword);

      return { message: 'Password has been successfully reset' };
    } catch (error) {
      throw new UnauthorizedException(error.message || 'Reset password failed');
    }
  }

  async changePassword(
    userId: number,
    changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    try {
      const { currentPassword, newPassword, confirmPassword } =
        changePasswordDto;

      if (newPassword !== confirmPassword) {
        throw new UnauthorizedException(
          'New password and confirm password do not match',
        );
      }

      const user = await this.userService.findOne(userId);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const isCurrentPasswordValid = await comparePassword(
        currentPassword,
        user.password,
      );

      if (!isCurrentPasswordValid) {
        throw new UnauthorizedException('Current password is incorrect');
      }

      const isSamePassword = await comparePassword(newPassword, user.password);
      if (isSamePassword) {
        throw new UnauthorizedException(
          'New password must be different from current password',
        );
      }

      const hashedNewPassword = await hashPassword(newPassword);

      await this.userService.update(userId, {
        password: hashedNewPassword,
      });

      return { message: 'Password has been successfully changed' };
    } catch (error) {
      throw new UnauthorizedException(
        error.message || 'Change password failed',
      );
    }
  }
}
