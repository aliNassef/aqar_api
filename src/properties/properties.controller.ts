import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ResponseStatus } from '../common/enums/response-status.enum.js';
import type { ApiResponse } from '../common/interfaces/api-response.interface.js';
import type { PaginatedData } from '../common/pagination/pagination.types.js';
import { PaginationQueryDto } from '../common/pagination/pagination-query.dto.js';
import { ParseBigIntPipe } from '../common/pipes/parse-bigint.pipe.js';
import { PropertiesService } from './properties.service.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import type { PropertyResponseDto } from './dto/property-response.dto.js';
import { AdminJwtGuard } from '../auth/admin-jwt.guard.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreatePropertyDto } from './dto/create-property.dto.js';

@Controller('api/v1/properties')
@ApiTags('Properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) { }

  @Get()
  async findAll(
    @Query() query: PaginationQueryDto,
  ): Promise<ApiResponse<PaginatedData<PropertyResponseDto>>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Properties loaded',
      data: await this.propertiesService.findAll(query),
    };
  }

  @Get(':id')
  async findById(
    @Param('id', ParseBigIntPipe) id: bigint,
  ): Promise<ApiResponse<PropertyResponseDto>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Property loaded',
      data: await this.propertiesService.findById(id),
    };
  }

  @Post()
  @ApiBearerAuth('admin-jwt')
  @UseGuards(AdminJwtGuard)
  async create(
    @Body() dto: CreatePropertyDto,
  ): Promise<ApiResponse<PropertyResponseDto>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Property created',
      data: await this.propertiesService.create(dto),
    };
  }

  @Patch(':id')
  @ApiBearerAuth('admin-jwt')
  @UseGuards(AdminJwtGuard)
  async update(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdatePropertyDto,
  ): Promise<ApiResponse<PropertyResponseDto>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Property updated',
      data: await this.propertiesService.update(id, dto),
    };
  }
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  @ApiBearerAuth('admin-jwt')
  @UseGuards(AdminJwtGuard)
  async delete(@Param('id', ParseBigIntPipe) id: bigint): Promise<void> {
    await this.propertiesService.delete(id);
  }
}
