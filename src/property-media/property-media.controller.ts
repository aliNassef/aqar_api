import {
  BadRequestException,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiParam, ApiTags } from '@nestjs/swagger';
import { AdminJwtGuard } from '../auth/admin-jwt.guard.js';
import { ResponseStatus } from '../common/enums/response-status.enum.js';
import type { ApiResponse } from '../common/interfaces/api-response.interface.js';
import { ParseBigIntPipe } from '../common/pipes/parse-bigint.pipe.js';
import type { PropertyImageResponseDto } from './dto/property-image-response.dto.js';
import { PropertyMediaService } from './property-media.service.js';
import { UploadPropertyImageDto } from './dto/upload-property-image.dto.js';

@Controller('api/v1/properties/:propertyId/images')
@ApiTags('Property Media')
@ApiBearerAuth('admin-jwt')
@UseGuards(AdminJwtGuard)
export class PropertyMediaController {
  constructor(private readonly propertyMediaService: PropertyMediaService) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'propertyId', example: '1', description: 'Property ID' })
  @ApiBody({ type: UploadPropertyImageDto })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024, files: 1 },
      fileFilter: (_request, file, callback) => {
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) {
          callback(new BadRequestException('Only JPEG, PNG, WebP, and GIF images are allowed'), false);
          return;
        }
        callback(null, true);
      },
    }),
  )
  async upload(
    @Param('propertyId', ParseBigIntPipe) propertyId: bigint,
    @UploadedFile(new ParseFilePipe({ fileIsRequired: true })) file: Express.Multer.File,
  ): Promise<ApiResponse<PropertyImageResponseDto>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Property image uploaded',
      data: await this.propertyMediaService.upload(propertyId, file),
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
