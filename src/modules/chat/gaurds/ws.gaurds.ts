// guards/ws-auth.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

@Injectable()
export class WsAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const client: Socket = context.switchToWs().getClient();

      let token = this.extractTokenFromHandshake(client);

      if (!token) {
        client.emit('error', { message: 'Authentication required' });
        throw new WsException('No token provided');
      }

      // Remove 'Bearer ' prefix if present
      if (token.startsWith('Bearer ')) {
        token = token.substring(7);
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      // Attach user info to the socket for later use

      client.data.user = payload;
      client.data.userId = payload?.id;

      return true;
    } catch (error) {
      console.error('WebSocket authentication failed:', error.message);
      throw new WsException('Authentication failed');
    }
  }

  private extractTokenFromHandshake(client: Socket): string | null {
    // Method 1: From query parameters
    const tokenFromQuery = client.handshake.query?.token as string;
    if (tokenFromQuery) return tokenFromQuery;

    // Method 2: From auth object
    const tokenFromAuth = client.handshake.auth?.token as string;
    if (tokenFromAuth) return tokenFromAuth;

    // Method 3: From Authorization header
    const authHeader = client.handshake.headers?.authorization as string;
    if (authHeader) return authHeader;

    // Method 4: From custom header
    const customHeader = client.handshake.headers?.['x-auth-token'] as string;
    if (customHeader) return customHeader;

    return null;
  }
}
