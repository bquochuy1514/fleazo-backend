import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { getAppReturnUrl } from '../utils/app-return-url.util';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  // Mobile app: GET /auth/google/login?returnUrl=<app deep link>. The link is
  // forwarded to Google as the OAuth `state` param, which Google echoes back
  // on /auth/google/callback — that's how the callback knows to send the
  // tokens to the app instead of the web frontend. Web requests send no
  // returnUrl, so no state is added and nothing changes for them.
  //
  // App logins also force Google's account picker (prompt=select_account):
  // the in-app browser shares Safari's cookies, so without it Google silently
  // reuses whichever account is signed in there and switching is impossible.
  getAuthenticateOptions(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const returnUrl = getAppReturnUrl(request.query.returnUrl);
    return returnUrl ? { state: returnUrl, prompt: 'select_account' } : {};
  }
}
