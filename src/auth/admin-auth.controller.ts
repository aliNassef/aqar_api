import { Body, Controller, Post } from '@nestjs/common';
import { ResponseStatus } from '../common/enums/response-status.enum.js';
import type { ApiResponse } from '../common/interfaces/api-response.interface.js';
import { AdminAuthService } from './admin-auth.service.js';
import { AdminLoginDto } from './dto/admin-login.dto.js';
import { ApiTags } from '@nestjs/swagger';

@Controller('api/v1/admin/auth')
@ApiTags('Admin Authentication')
export class AdminAuthController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  @Post('login')
  async login(
    @Body() dto: AdminLoginDto,
  ): Promise<ApiResponse<{ accessToken: string }>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Admin signed in',
      data: await this.adminAuthService.login(dto),
    };
  }
}
