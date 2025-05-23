import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
import { jwtDecode } from 'jwt-decode';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly configService: ConfigService) {}

  async use(req: any, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Authorization token missing or invalid');
    }

    // const token = authHeader.split(' ')[1]; // Extract token from the header

    try {
      const decodedTokenData: any = jwtDecode(req.headers.authorization);
      if (!decodedTokenData || !decodedTokenData.oid) {
        throw new UnauthorizedException(
          'Token does not contain valid user data',
        );
      }

      req.user = decodedTokenData;
      next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);

      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token has expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid token format or signature');
      } else {
        throw new UnauthorizedException('Invalid or malformed token');
      }
    }
  }
}
