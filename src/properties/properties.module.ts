import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PropertiesController } from './properties.controller.js';
import { PropertiesService } from './properties.service.js';
import { AdminJwtGuard } from '../auth/admin-jwt.guard.js';

@Module({
  imports: [AuthModule],
  controllers: [PropertiesController],
  providers: [PropertiesService, AdminJwtGuard],
})
export class PropertiesModule {}
