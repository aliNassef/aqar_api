import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { VisitorSessionRequest } from './visitor-session.types.js';

export const CurrentVisitorSession = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const request = context.switchToHttp().getRequest<VisitorSessionRequest>();
    return request.visitorSessionId!;
  },
);
