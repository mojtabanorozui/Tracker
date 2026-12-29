import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { LogInDto } from '../dto/login-dto.js';
import { SignupDto } from '../dto/signup-dto.js';
import { SupabaseAuthGuard } from '../guards/supabase-auth.guard.js';
import { AuthService } from './auth.service.js';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('signup')
  signup(@Body() body: SignupDto) {
    return this.authService.signup(body.email, body.password);
  }
  @Post('login')
  login(@Body() body: LogInDto) {
    return this.authService.logIn(body.email, body.password);
  }
  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  getMe(@Req() request: Request) {
    return request.user;
  }

  @Post('forgot-password')
  forgotPassword(@Body('email') email: string) {
    return this.authService.forgotPassword(email);
  }
}
