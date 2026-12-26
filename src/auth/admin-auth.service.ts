import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { AdminLoginDto } from './dto/admin-login.dto.js';

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: AdminLoginDto): Promise<{ accessToken: string }> {
    const adminUsername = this.configService.getOrThrow<string>('ADMIN_USERNAME');
    const passwordHash = this.configService.getOrThrow<string>('ADMIN_PASSWORD_HASH');
    const passwordMatches = await compare(dto.password, passwordHash);

    if (dto.username !== adminUsername || !passwordMatches) {
      throw new UnauthorizedException('Invalid username or password');
    }

    return {
      accessToken: await this.jwtService.signAsync({ sub: 'admin', role: 'admin' }),
    };
  }
}
