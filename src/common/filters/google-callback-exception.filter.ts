import {
  ArgumentsHost,
  Catch,
  HttpException,
  UnauthorizedException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Request, Response } from 'express';
import {
  appendQueryParams,
  getAppReturnUrl,
} from '../utils/app-return-url.util';

// Scoped to GET /auth/google/callback only. When the login was started by the
// mobile app (state = app deep link), a failure — the user declining on
// Google's consent screen, or a banned account — is sent back to the app as
// ?error=<message> so its in-app browser closes and the app shows the message.
// Web logins (no app state) keep Nest's default JSON error response.
@Catch()
export class GoogleCallbackExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const appReturnUrl = getAppReturnUrl(request.query.state);

    if (!appReturnUrl) {
      return super.catch(exception, host);
    }

    return response.redirect(
      appendQueryParams(appReturnUrl, { error: this.toMessage(exception) }),
    );
  }

  private toMessage(exception: unknown): string {
    // Passport failure (e.g. access_denied) surfaces as a bare 401
    if (exception instanceof UnauthorizedException) {
      return 'Chưa đăng nhập Google được, bạn thử lại nhé.';
    }
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      if (typeof body === 'object' && 'message' in body) {
        const { message } = body;
        if (typeof message === 'string') return message;
      }
    }
    return 'Đăng nhập Google thất bại, vui lòng thử lại.';
  }
}
