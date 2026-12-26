import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PropertyMediaController } from './property-media.controller.js';
import { PropertyMediaService } from './property-media.service.js';
import { AdminJwtGuard } from '../auth/admin-jwt.guard.js';

@Module({
  imports: [AuthModule],
  controllers: [PropertyMediaController],
  providers: [PropertyMediaService, AdminJwtGuard],
})
export class PropertyMediaModule {}
