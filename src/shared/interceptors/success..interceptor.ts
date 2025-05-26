// success.interceptor.ts
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class SuccessInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response = context.switchToHttp().getResponse();

    return next.handle().pipe(
      map((data) => {
        const statusCode = response.statusCode;
        const message = data?.message || 'Operation successful';
        const responseData = data?.result ?? data;

        return {
          success: true,
          message,
          data: responseData,
          error: null,
          statusCode,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
