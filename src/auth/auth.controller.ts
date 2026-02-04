import { Controller, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { Body, Post, Request } from '@nestjs/common';
import { LocalAuthGuard } from './guards/local.guard';
import { JwtRefreshGuard } from './guards/refresh-jwt.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signUp')
  async signup(@Body() createUserDto: CreateUserDto) {
    return this.authService.signup(createUserDto);
  }
  @UseGuards(LocalAuthGuard)
  @Post('logIn')
  async login(@Request() req) {
    return this.authService.login(req.user);
  }
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  async refreshToken(@Request() req: any) {
    const userId = req.user.userId;
    const refreshToken = req.user.refreshToken;
    return this.authService.refreshToken(userId, refreshToken);
  }
}
