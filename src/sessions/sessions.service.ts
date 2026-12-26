import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SessionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) { }

  async resolve(cookieHeader?: string): Promise<{ id: string; isNew: boolean }> {
    const cookieName = this.config.get<string>('SESSION_COOKIE_NAME', 'visitor_session');
    const sessionId = this.readCookie(cookieHeader, cookieName);
    const now = new Date();

    if (sessionId && /^[0-9a-f-]{36}$/i.test(sessionId)) {
      const existing = await this.prisma.visitorSession.findUnique({
        where: { id: sessionId },
      });
      if (existing && existing.expiresAt > now) {
        const ttlDays = this.config.get<number>('SESSION_TTL_DAYS', 30);
        const expiresAt = new Date(now.getTime() + ttlDays * 86_400_000);
        await this.prisma.visitorSession.update({
          where: { id: existing.id },
          data: { expiresAt },
        });
        return { id: existing.id, isNew: false };
      }
    }

    const ttlDays = this.config.get<number>('SESSION_TTL_DAYS', 30);
    const created = await this.prisma.visitorSession.create({
      data: {
        id: randomUUID(),
        expiresAt: new Date(now.getTime() + ttlDays * 86_400_000),
      },
    });
    return { id: created.id, isNew: true };
  }

  cookieHeader(sessionId: string): string {
    const cookieName = this.config.get<string>('SESSION_COOKIE_NAME', 'visitor_session');
    const ttlDays = this.config.get<number>('SESSION_TTL_DAYS', 30);
    const attributes = [
      `${cookieName}=${encodeURIComponent(sessionId)}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      `Max-Age=${Math.floor(ttlDays * 86_400)}`,
    ];
    if (this.config.get<string>('NODE_ENV') === 'production') attributes.push('Secure');
    return attributes.join('; ');
  }

  private readCookie(cookieHeader: string | undefined, cookieName: string): string | undefined {
    const part = cookieHeader
      ?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`${cookieName}=`));
    if (!part) return undefined;

    try {
      return decodeURIComponent(part.slice(cookieName.length + 1));
    } catch {
      return undefined;
    }
  }
}
