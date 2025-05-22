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
  intercept(_context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      catchError((err: unknown) => {
        console.error('Caught error:', err);

        // Ensure err is always treated as an object
        const isHttpException = err instanceof HttpException;
        const isError = err instanceof Error;

        const status = isHttpException
          ? err.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR;

        const errorResponse = isHttpException
          ? err.getResponse()
          : isError
            ? { message: err.message, stack: err.stack }
            : { message: typeof err === 'string' ? err : 'Unexpected error' };

        // Wrap in HttpException with safe structure
        return throwError(
          () =>
            new HttpException(
              {
                statusCode: status,
                error: errorResponse,
              },
              status,
            ),
        );
      }),
    );
  }
}
