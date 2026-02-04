import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from 'src/users/users.schema';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async signup(createUserDto: CreateUserDto): Promise<User> {
    const existing = await this.usersService.findByEmail(createUserDto.email);
    if (existing) throw new ConflictException('email is already exist');
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = await this.usersService.create({
      ...createUserDto,
      password: hashedPassword,
    });
    return user;
  }
  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('email or password is wrong');
    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new UnauthorizedException('email or password is wrong');
    return user;
  }

  async getTokens(email: string, userId: string, role: string) {
    const payload = { sub: userId, email, role };
    const access_token = this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('ACCESS_SECRET'),
      expiresIn: '15m',
    });
    const refresh_token = this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('REFRESH_SECRET'),
      expiresIn: '7d',
    });
    return { access_token, refresh_token };
  }

  async login(user: UserDocument) {
    const tokens = await this.getTokens(user.email, user.id, user.role);
    const hashedRefreshToken = await bcrypt.hash(tokens.refresh_token, 10);
    await this.usersService.setRefreshToken(hashedRefreshToken, user.id);
    return tokens;
  }
  async refreshToken(userId: string, refreshToken: string) {
    const user = await this.usersService.findById(userId);

    if (!user || !user.refreshToken)
      throw new UnauthorizedException('invalid refresh token');

    const ismatch = await bcrypt.compare(refreshToken, user.refreshToken);

    if (!ismatch) throw new UnauthorizedException('invalid refresh token');

    const tokens = await this.getTokens(user.email, user.id, user.role);

    const hashedRefreshToken = await bcrypt.hash(tokens.refresh_token, 10);
    await this.usersService.setRefreshToken(hashedRefreshToken, user.id);
    return tokens;
  }
}
