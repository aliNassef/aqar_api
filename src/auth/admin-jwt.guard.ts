import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

interface AdminTokenPayload {
  sub: string;
  role: string;
}

@Injectable()
export class AdminJwtGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
    }>();
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Bearer token required');
    }

    try {
      const payload = await this.jwtService.verifyAsync<AdminTokenPayload>(token);
      if (payload.sub !== 'admin' || payload.role !== 'admin') {
        throw new UnauthorizedException('Admin token required');
      }
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    return true;
  }
}
