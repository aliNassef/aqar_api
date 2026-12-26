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
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminJwtGuard } from '../auth/admin-jwt.guard.js';
import { ResponseStatus } from '../common/enums/response-status.enum.js';
import type { ApiResponse } from '../common/interfaces/api-response.interface.js';
import type { PaginatedData } from '../common/pagination/pagination.types.js';
import { PaginationQueryDto } from '../common/pagination/pagination-query.dto.js';
import { ParseBigIntPipe } from '../common/pipes/parse-bigint.pipe.js';
import { CreateResidentAreaDto } from './dto/create-resident-area.dto.js';
import type { ResidentAreaResponseDto } from './dto/resident-area-response.dto.js';
import { UpdateResidentAreaDto } from './dto/update-resident-area.dto.js';
import { ResidentAreasService } from './resident-areas.service.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('api/v1/resident-areas')
@ApiTags('Resident Areas')
export class ResidentAreasController {
  constructor(private readonly residentAreasService: ResidentAreasService) {}

  @Get()
  async findAll(
    @Query() query: PaginationQueryDto,
  ): Promise<ApiResponse<PaginatedData<ResidentAreaResponseDto>>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Resident areas loaded',
      data: await this.residentAreasService.findAll(query),
    };
  }

  @Get(':id')
  async findById(
    @Param('id', ParseBigIntPipe) id: bigint,
  ): Promise<ApiResponse<ResidentAreaResponseDto>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Resident area loaded',
      data: await this.residentAreasService.findById(id),
    };
  }

  @Post()
  @ApiBearerAuth('admin-jwt')
  @UseGuards(AdminJwtGuard)
  async create(
    @Body() dto: CreateResidentAreaDto,
  ): Promise<ApiResponse<ResidentAreaResponseDto>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Resident area created',
      data: await this.residentAreasService.create(dto),
    };
  }

  @Patch(':id')
  @ApiBearerAuth('admin-jwt')
  @UseGuards(AdminJwtGuard)
  async update(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateResidentAreaDto,
  ): Promise<ApiResponse<ResidentAreaResponseDto>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Resident area updated',
      data: await this.residentAreasService.update(id, dto),
    };
  }

  @Delete(':id')
  @ApiBearerAuth('admin-jwt')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AdminJwtGuard)
  async delete(@Param('id', ParseBigIntPipe) id: bigint): Promise<void> {
    await this.residentAreasService.delete(id);
  }
}
