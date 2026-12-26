import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ResidentAreasController } from './resident-areas.controller.js';
import { ResidentAreasService } from './resident-areas.service.js';
import { AdminJwtGuard } from '../auth/admin-jwt.guard.js';

@Module({
  imports: [AuthModule],
  controllers: [ResidentAreasController],
  providers: [ResidentAreasService, AdminJwtGuard],
})
export class ResidentAreasModule {}
