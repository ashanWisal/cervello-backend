import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    if (!request.connection) return next.handle();

    const start = new Date();

    // Handle the case where request.connection is not available in newer versions of Node
    const requestIp =
      request.headers['X-Forwarded-For'] ||
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress; // For newer versions of Node.js

    console.log(
      `[${start.toISOString()}]: Received HTTP request from ${requestIp} *** [${
        request.method
      }] ${request.url}`,
    );

    return next.handle().pipe(
      tap({
        next: () => {
          const end = new Date();
          console.log(
            `[${end.toISOString()}]: Completed HTTP request from ${requestIp} *** [${
              request.method
            }] ${request.url} (${end.getTime() - start.getTime()}ms)`,
          );
        },
        error: (error) => {
          const end = new Date();
          console.error(
            `[${end.toISOString()}]: ERROR in HTTP request from ${requestIp} *** [${
              request.method
            }] ${request.url} (${end.getTime() - start.getTime()}ms)`,
            error,
          );
        },
      }),
    );
  }
}
