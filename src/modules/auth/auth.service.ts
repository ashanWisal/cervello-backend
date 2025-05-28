import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { comparePassword } from './helpers/password.helper';
import { CreateUserDto } from '../user/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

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
      console.log({ _ });
      return result;
    } catch (error) {
      console.error('Error in validateUser:', error.message);
      throw new UnauthorizedException(error.message || 'Validation failed');
    }
  }

  async login(email: string, password: string) {
    try {
      const user = await this.validateUser(email, password);

      const payload = {
        ...user,
        role: user.role.name,
        region: user.region.name,
      };

      const accessToken = this.jwtService.sign(payload);
      const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

      return {
        user: { ...payload },
        access_token: accessToken,
        refresh_token: refreshToken,
      };
    } catch (error) {
      console.error('Error in login:', error.message);
      throw new UnauthorizedException(error.message || 'Login failed');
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

      // Remove password from the returned user object
      const { password: _, ...result } = newUser;
      console.log({ _ });

      return result;
    } catch (error) {
      console.error('Error in register:', error.message);
      throw new UnauthorizedException(error.message || 'Registration failed');
    }
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    try {
      const user = await this.userService.findByEmail(email);

      if (!user) {
        throw new UnauthorizedException('User with this email does not exist');
      }

      const resetToken = this.jwtService.sign(
        { email: user.email, id: user.id },
        { expiresIn: '1h' },
      );

      // Here you would typically send the resetToken via email to the user
      // For example: await this.emailService.sendPasswordResetEmail(user.email, resetToken);

      console.log(`Password reset token for ${email}: ${resetToken}`);

      return { message: 'Password reset token sent to your email' };
    } catch (error) {
      console.error('Error in forgotPassword:', error.message);
      throw new UnauthorizedException(
        error.message || 'Forgot password failed',
      );
    }
  }

  async resetPassword(
    resetToken: string,
    oldPassword: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<{ message: string }> {
    try {
      const decoded = this.jwtService.verify(resetToken);

      const user = await this.userService.findByEmail(decoded.email);

      if (!user) {
        throw new UnauthorizedException('Invalid token or user does not exist');
      }

      await this.userService.updatePassword(
        user.id,
        oldPassword,
        newPassword,
        confirmPassword,
      );

      return { message: 'Password has been successfully reset' };
    } catch (error) {
      console.error('Error in resetPassword:', error.message);
      throw new UnauthorizedException(error.message || 'Reset password failed');
    }
  }
}
