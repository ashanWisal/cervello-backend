import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '@app/modules/user/user.service';
import { UserRoleEnum } from '@app/modules/user/enums/user-roles.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: any) {
    try {
      const { email } = payload;
      if (!email) {
        throw new UnauthorizedException('Authentication Failed');
      }

      // Validate role
      if (!Object.values(UserRoleEnum).includes(payload.role)) {
        throw new UnauthorizedException('Invalid user role in token');
      }

      const user = await this.userService.findByEmail(email);
      if (!user) {
        throw new UnauthorizedException(
          'Authentication Failed, user not found!',
        );
      }

      return { ...user, role: user.role.name, region: user.region.name };
    } catch (error) {
      console.error(error);
      throw new UnauthorizedException('Authentication Failed');
    }
  }
}
