import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  type ExceptionFilter,
} from '@nestjs/common';
import type { ApiErrorResponse } from '@communityshield/contracts';
import type { Request, Response } from 'express';

interface NestErrorBody {
  error?: string;
  message?: string | string[];
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const statusCode =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : undefined;
    const body = this.toErrorBody(exceptionResponse);

    const payload: ApiErrorResponse = {
      statusCode,
      code: body.error?.toUpperCase().replaceAll(' ', '_') ?? 'INTERNAL_SERVER_ERROR',
      message: statusCode === 500 ? 'Internal server error' : (body.message ?? 'Request failed'),
      requestId: String(response.locals.requestId ?? request.header('x-request-id') ?? 'unknown'),
    };

    response.status(statusCode).json(payload);
  }

  private toErrorBody(value: string | object | undefined): NestErrorBody {
    if (typeof value === 'string') return { message: value };
    if (value && 'message' in value) return value as NestErrorBody;
    return {};
  }
}
