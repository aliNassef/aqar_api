import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminJwtGuard } from '../auth/admin-jwt.guard.js';
import { ResponseStatus } from '../common/enums/response-status.enum.js';
import type { ApiResponse } from '../common/interfaces/api-response.interface.js';
import { ParseBigIntPipe } from '../common/pipes/parse-bigint.pipe.js';
import { AttachPropertyImageDto } from './dto/attach-property-image.dto.js';
import type { PropertyImageResponseDto } from './dto/property-image-response.dto.js';
import { PropertyMediaService } from './property-media.service.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('api/v1/properties/:propertyId/images')
@ApiTags('Property Media')
@ApiBearerAuth('admin-jwt')
@UseGuards(AdminJwtGuard)
export class PropertyMediaController {
  constructor(private readonly propertyMediaService: PropertyMediaService) {}

  @Post('upload-signature')
  async createUploadSignature(
    @Param('propertyId', ParseBigIntPipe) propertyId: bigint,
  ): Promise<ApiResponse<Awaited<ReturnType<PropertyMediaService['createUploadSignature']>>>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Cloudinary upload signature created',
      data: await this.propertyMediaService.createUploadSignature(propertyId),
    };
  }

  @Post()
  async attach(
    @Param('propertyId', ParseBigIntPipe) propertyId: bigint,
    @Body() dto: AttachPropertyImageDto,
  ): Promise<ApiResponse<PropertyImageResponseDto>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Property image attached',
      data: await this.propertyMediaService.attach(propertyId, dto),
    };
  }

  @Delete(':imageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('propertyId', ParseBigIntPipe) propertyId: bigint,
    @Param('imageId', ParseBigIntPipe) imageId: bigint,
  ): Promise<void> {
    await this.propertyMediaService.delete(propertyId, imageId);
  }
}
