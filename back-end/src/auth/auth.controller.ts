import { Body, Controller, Post } from '@nestjs/common';
import { LogInDto } from '../dto/login-dto.js';
import { SignupDto } from '../dto/signup-dto.js';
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
}
