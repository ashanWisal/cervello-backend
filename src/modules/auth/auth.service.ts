import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { UserEntity } from '../user/entities/user.entity';
import { comparePassword } from './helpers/password.helper';
import { Role } from '../role/entities/role.entity';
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
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Remove password from the returned user object
    const { password: _, ...result } = user;
    console.log({ password: _, ...result });
    return result;
  }

  async login(user: UserEntity) {
    const payload = {
      email: user?.email,
      sub: user?.id,
      roles: user?.role,
    };

    return {
      user: { ...user },
      access_token: this.jwtService.sign(payload),
    };
  }

  async register( createUserDto: CreateUserDto) {
    // Check if user already exists
    console.log('createUserDto', createUserDto);
    const existingUser = await this.userService.findByEmail(createUserDto?.email);
    if (existingUser) {
      throw new UnauthorizedException('User already exists');
    }

    // Create new user
    const newUser = await this.userService.create(createUserDto);

    // Generate token
    const { password: _, ...result } = newUser;

    
    console.log({ password: _, ...result });
    
    return this.login(result as UserEntity);
  }
}
