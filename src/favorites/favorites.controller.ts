import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ResponseStatus } from '../common/enums/response-status.enum.js';
import type { ApiResponse } from '../common/interfaces/api-response.interface.js';
import type { PaginatedData } from '../common/pagination/pagination.types.js';
import { PaginationQueryDto } from '../common/pagination/pagination-query.dto.js';
import { ParseBigIntPipe } from '../common/pipes/parse-bigint.pipe.js';
import { CurrentVisitorSession } from '../sessions/current-visitor-session.decorator.js';
import { VisitorSessionGuard } from '../sessions/visitor-session.guard.js';
import type { FavoriteResponseDto } from './dto/favorite-response.dto.js';
import { FavoritesService } from './favorites.service.js';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';

@Controller('api/v1/favorites')
@ApiTags('Favorites')
@ApiCookieAuth('visitor-session')
@UseGuards(VisitorSessionGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  async findAll(
    @CurrentVisitorSession() sessionId: string,
    @Query() query: PaginationQueryDto,
  ): Promise<ApiResponse<PaginatedData<FavoriteResponseDto>>> {
    return {
      status: ResponseStatus.SUCCESS,
      message: 'Favorites loaded',
      data: await this.favoritesService.findAll(sessionId, query),
    };
  }

  @Put(':propertyId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async add(
    @CurrentVisitorSession() sessionId: string,
    @Param('propertyId', ParseBigIntPipe) propertyId: bigint,
  ): Promise<void> {
    await this.favoritesService.add(sessionId, propertyId);
  }

  @Delete(':propertyId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentVisitorSession() sessionId: string,
    @Param('propertyId', ParseBigIntPipe) propertyId: bigint,
  ): Promise<void> {
    await this.favoritesService.remove(sessionId, propertyId);
  }
}
