// error.interceptor.ts
import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable()
export class ErrorInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((err: unknown) => {
        const timestamp = new Date().toISOString();
        const response = context.switchToHttp().getResponse();

        // Handle different error types
        const isHttpException = err instanceof HttpException;
        const status = isHttpException
          ? err.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR;

        let message = 'Internal server error';
        let errorDetails: any = null;

        if (isHttpException) {
          const exceptionResponse = err.getResponse();
          message = (exceptionResponse as any).message || err.message;
          errorDetails = (exceptionResponse as any).error || exceptionResponse;
        } else if (err instanceof Error) {
          message = err.message;
          errorDetails = { stack: err.stack };
        } else {
          errorDetails = err;
        }

        // Format error response
        response.status(status);

        return throwError(
          () =>
            new HttpException(
              {
                success: false,
                message,
                data: null,
                error: errorDetails,
                statusCode: status,
                timestamp,
              },
              status,
            ),
        );
      }),
    );
  }
}
