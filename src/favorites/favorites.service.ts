import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { createPaginatedData, getPaginationArgs } from '../common/pagination/pagination.util.js';
import type { PaginatedData } from '../common/pagination/pagination.types.js';
import type { PaginationQueryDto } from '../common/pagination/pagination-query.dto.js';
import type { FavoriteResponseDto } from './dto/favorite-response.dto.js';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    sessionId: string,
    query: PaginationQueryDto,
  ): Promise<PaginatedData<FavoriteResponseDto>> {
    const where = { sessionId };
    const [favorites, total] = await Promise.all([
      this.prisma.favorite.findMany({
        where,
        ...getPaginationArgs(query.page, query.limit),
        orderBy: [{ createdAt: 'desc' }, { propertyId: 'desc' }],
        include: {
          property: {
            include: {
              residentArea: { select: { id: true, name: true } },
              images: {
                orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }, { id: 'asc' }],
              },
            },
          },
        },
      }),
      this.prisma.favorite.count({ where }),
    ]);

    const items = favorites.map((favorite): FavoriteResponseDto => ({
      createdAt: favorite.createdAt,
      property: {
        ...favorite.property,
        id: favorite.property.id.toString(),
        latitude: favorite.property.latitude.toString(),
        longitude: favorite.property.longitude.toString(),
        price: favorite.property.price.toString(),
        areaSqm: favorite.property.areaSqm.toString(),
        residentArea: favorite.property.residentArea
          ? {
              id: favorite.property.residentArea.id.toString(),
              name: favorite.property.residentArea.name,
            }
          : null,
        images: favorite.property.images.map((image) => ({
          ...image,
          id: image.id.toString(),
        })),
      },
    }));

    return createPaginatedData(items, total, query.page, query.limit);
  }

  async add(sessionId: string, propertyId: bigint): Promise<void> {
    const property = await this.prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) throw new NotFoundException('Property not found');

    await this.prisma.favorite.upsert({
      where: { sessionId_propertyId: { sessionId, propertyId } },
      create: { sessionId, propertyId },
      update: {},
    });
  }

  async remove(sessionId: string, propertyId: bigint): Promise<void> {
    await this.prisma.favorite.deleteMany({ where: { sessionId, propertyId } });
  }
}
