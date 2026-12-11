/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Req,
  Res,
  UseFilters,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshAuthGuard } from '../../common/guards/refresh-auth.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyForgotOtpDto } from './dto/verify-forgot-otp.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SetInitialPasswordDto } from './dto/set-initial-password.dto';
import { GoogleAuthGuard } from '../../common/guards/google-auth.guard';
import { GoogleCallbackExceptionFilter } from '../../common/filters/google-callback-exception.filter';
import {
  appendQueryParams,
  getAppReturnUrl,
} from '../../common/utils/app-return-url.util';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../common/types/jwt-payload.type';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.handleRegister(registerDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.handleLogin(loginDto);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.handleVerifyOtp(verifyOtpDto);
  }

  @Post('resend-otp')
  async resendOtp(@Body() resendOtpDto: ResendOtpDto) {
    return this.authService.handleResendOtp(resendOtpDto);
  }

  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  async refresh(@Request() req) {
    return this.authService.handleRefreshToken(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req) {
    return this.authService.handleLogout(req.user.id);
  }

  @Post('forgot-password')
  forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.handleForgotPassword(forgotPasswordDto);
  }

  @Post('verify-forgot-otp')
  verifyForgotOtp(@Body() verifyForgotOtpDto: VerifyForgotOtpDto) {
    return this.authService.handleVerifyForgotOtp(verifyForgotOtpDto);
  }

  @Post('reset-password')
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.handleResetPassword(resetPasswordDto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('set-initial-password')
  setInitialPassword(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SetInitialPasswordDto,
  ) {
    return this.authService.handleSetInitialPassword(user.id, dto);
  }

  @Get('google/login')
  @UseGuards(GoogleAuthGuard)
  googleLogin() {}

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  @UseFilters(GoogleCallbackExceptionFilter)
  async googleCallback(@Req() req, @Res() res) {
    const response = await this.authService.loginWithGoogle(req.user);

    // 1. Login started by the mobile app (see GoogleAuthGuard): hand the
    // tokens back to the app's deep link instead of the web frontend
    const appReturnUrl = getAppReturnUrl(req.query.state);
    if (appReturnUrl) {
      return res.redirect(
        appendQueryParams(appReturnUrl, {
          access_token: response.access_token,
          refresh_token: response.refresh_token,
          message: response.message,
        }),
      );
    }

    // 2. Web login: unchanged
    const redirectUrl = `${process.env.FRONTEND_URL}/google-callback?access_token=${response.access_token}&refresh_token=${response.refresh_token}&message=${encodeURIComponent(response.message)}`;
    return res.redirect(redirectUrl);
  }
}
