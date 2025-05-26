import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import { comparePassword } from './helpers/password.helper';
import { CreateUserDto } from '../user/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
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
    console.log(_);
    return result;
  }

  async login(user: User) {
    const payload = {
      ...user,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return {
      user: { ...user },
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  async register(createUserDto: CreateUserDto) {
    // Check if user already exists
    console.log('createUserDto', createUserDto);
    const existingUser = await this.userService.findByEmail(
      createUserDto?.email,
    );
    if (existingUser) {
      throw new UnauthorizedException('User already exists');
    }

    // Create new user
    const newUser = await this.userService.create(createUserDto);

    // Generate token
    const { password: _, ...result } = newUser;

    console.log(_);

    return this.login(result as User);
  }
}
