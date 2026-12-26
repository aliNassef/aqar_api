import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { SessionsService } from './sessions.service.js';
import type { VisitorSessionRequest } from './visitor-session.types.js';

@Injectable()
export class VisitorSessionGuard implements CanActivate {
  constructor(private readonly sessionsService: SessionsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<VisitorSessionRequest>();
    const response = context.switchToHttp().getResponse<{
      setHeader(name: string, value: string): void;
    }>();
    const session = await this.sessionsService.resolve(request.headers.cookie);
    request.visitorSessionId = session.id;
    if (session.isNew) {
      response.setHeader('Set-Cookie', this.sessionsService.cookieHeader(session.id));
    }
    return true;
  }
}
