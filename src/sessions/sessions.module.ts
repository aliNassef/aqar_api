import { Module } from '@nestjs/common';
import { SessionsService } from './sessions.service.js';
import { VisitorSessionGuard } from './visitor-session.guard.js';

@Module({
  providers: [SessionsService, VisitorSessionGuard],
  exports: [SessionsService, VisitorSessionGuard],
})
export class SessionsModule {}
