import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { Utils } from 'src/shared/classses/password';
import { User } from '../user/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await Utils.comparePassword(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Remove password from the returned user object
    const { password: _, ...result } = user;
    console.log({ password: _, ...result });
    return result;
  }

  async login(user: User) {
    const payload = {
      email: user.email,
      sub: user.id,
      roles: user.role,
    };

    return {
      user: { ...user },
      access_token: this.jwtService.sign(payload),
    };
  }

  async register(userData: { email: string; password: string; name: string }) {
    // Check if user already exists
    const existingUser = await this.userService.findByEmail(userData.email);
    if (existingUser) {
      throw new UnauthorizedException('User already exists');
    }

    // Create new user
    const newUser = await this.userService.create(userData);

    // Generate token
    const { password: _, ...result } = newUser;
    console.log({ password: _, ...result });
    return this.login(result as User);
  }
}
