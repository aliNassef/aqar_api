import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { createPaginatedData, getPaginationArgs } from '../common/pagination/pagination.util.js';
import type { PaginatedData } from '../common/pagination/pagination.types.js';
import type { FindPropertiesQueryDto } from './dto/find-properties-query.dto.js';
import { CreatePropertyDto } from './dto/create-property.dto.js';
import { UpdatePropertyDto } from './dto/update-property.dto.js';
import type { PropertyResponseDto } from './dto/property-response.dto.js';

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: bigint): Promise<PropertyResponseDto> {
    const property = await this.prisma.property.findFirst({
      where: { id, status: 'available' },
      include: {
        residentArea: { select: { id: true, name: true } },
        images: {
          orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }, { id: 'asc' }],
        },
      },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return {
      ...property,
      id: property.id.toString(),
      latitude: property.latitude.toString(),
      longitude: property.longitude.toString(),
      price: property.price.toString(),
      areaSqm: property.areaSqm.toString(),
      residentAreaId: property.residentAreaId?.toString() ?? null,
      residentArea: property.residentArea
        ? { id: property.residentArea.id.toString(), name: property.residentArea.name }
        : null,
      images: property.images.map((image) => ({
        ...image,
        id: image.id.toString(),
      })),
    };
  }

  async findAll(
    query: FindPropertiesQueryDto,
  ): Promise<PaginatedData<PropertyResponseDto>> {
    const { page, limit, search, unitType, listingType, residentAreaId, minPrice, maxPrice, bedrooms, sort } = query;
    const paginationArgs = getPaginationArgs(page, limit);
    const where = {
      status: 'available' as const,
      ...(unitType ? { unitType } : {}),
      ...(listingType ? { listingType } : {}),
      ...(residentAreaId ? { residentAreaId: BigInt(residentAreaId) } : {}),
      ...(bedrooms !== undefined ? { bedrooms: { gte: bedrooms } } : {}),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? { price: { ...(minPrice !== undefined ? { gte: minPrice } : {}), ...(maxPrice !== undefined ? { lte: maxPrice } : {}) } }
        : {}),
      ...(search?.trim()
        ? { OR: [
            { address: { contains: search.trim(), mode: 'insensitive' as const } },
            { description: { contains: search.trim(), mode: 'insensitive' as const } },
            { residentArea: { is: { name: { contains: search.trim(), mode: 'insensitive' as const } } } },
          ] }
        : {}),
    };

    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new BadRequestException('minPrice must be less than or equal to maxPrice');
    }

    const orderBy = sort === 'price_asc'
      ? [{ price: 'asc' as const }, { id: 'desc' as const }]
      : sort === 'price_desc'
        ? [{ price: 'desc' as const }, { id: 'desc' as const }]
        : [{ createdAt: 'desc' as const }, { id: 'desc' as const }];

    const [properties, total] = await Promise.all([
      this.prisma.property.findMany({
        where,
        ...paginationArgs,
        orderBy,
        include: {
          residentArea: { select: { id: true, name: true } },
          images: {
            orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }, { id: 'asc' }],
          },
        },
      }),
      this.prisma.property.count({ where }),
    ]);

    const items = properties.map((property): PropertyResponseDto => ({
      ...property,
      id: property.id.toString(),
      latitude: property.latitude.toString(),
      longitude: property.longitude.toString(),
      price: property.price.toString(),
      areaSqm: property.areaSqm.toString(),
      residentAreaId: property.residentAreaId?.toString() ?? null,
      residentArea: property.residentArea
        ? {
            id: property.residentArea.id.toString(),
            name: property.residentArea.name,
          }
        : null,
      images: property.images.map((image) => ({
        ...image,
        id: image.id.toString(),
      })),
    }));

    return createPaginatedData(items, total, page, limit);
  }

  async create(dto: CreatePropertyDto): Promise<PropertyResponseDto> {
    const property = await this.prisma.property.create({
      data: {
        address: dto.address,
        description: dto.description,
        latitude: dto.latitude,
        longitude: dto.longitude,
        bedrooms: dto.bedrooms,
        floor: dto.floor,
        bathrooms: dto.bathrooms,
        price: dto.price,
        areaSqm: dto.areaSqm,
        listingType: dto.listingType,
        unitType: dto.unitType,
        ...(dto.residentAreaId === undefined
          ? {}
          : { residentArea: { connect: { id: BigInt(dto.residentAreaId) } } }),
      },
      include: {
        residentArea: { select: { id: true, name: true } },
        images: {
          orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }, { id: 'asc' }],
        },
      },
    });

    return {
      ...property,
      id: property.id.toString(),
      latitude: property.latitude.toString(),
      longitude: property.longitude.toString(),
      price: property.price.toString(),
      areaSqm: property.areaSqm.toString(),
      residentAreaId: property.residentAreaId?.toString() ?? null,
      residentArea: property.residentArea
        ? { id: property.residentArea.id.toString(), name: property.residentArea.name }
        : null,
      images: property.images.map((image) => ({
        ...image,
        id: image.id.toString(),
      })),
    };
  }

  async update(id: bigint, dto: UpdatePropertyDto): Promise<PropertyResponseDto> {
    const existing = await this.prisma.property.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Property not found');
    }

    const property = await this.prisma.property.update({
      where: { id },
      data: {
        address: dto.address,
        description: dto.description,
        latitude: dto.latitude,
        longitude: dto.longitude,
        bedrooms: dto.bedrooms,
        floor: dto.floor,
        bathrooms: dto.bathrooms,
        price: dto.price,
        areaSqm: dto.areaSqm,
        listingType: dto.listingType,
        unitType: dto.unitType,
        status: dto.status,
        ...(dto.residentAreaId === undefined
          ? {}
          : dto.residentAreaId === null
            ? { residentArea: { disconnect: true } }
            : { residentArea: { connect: { id: BigInt(dto.residentAreaId) } } }),
      },
      include: {
        residentArea: { select: { id: true, name: true } },
        images: {
          orderBy: [{ isPrimary: 'desc' }, { position: 'asc' }, { id: 'asc' }],
        },
      },
    });

    return {
      ...property,
      id: property.id.toString(),
      latitude: property.latitude.toString(),
      longitude: property.longitude.toString(),
      price: property.price.toString(),
      areaSqm: property.areaSqm.toString(),
      residentAreaId: property.residentAreaId?.toString() ?? null,
      residentArea: property.residentArea
        ? { id: property.residentArea.id.toString(), name: property.residentArea.name }
        : null,
      images: property.images.map((image) => ({
        ...image,
        id: image.id.toString(),
      })),
    };
  }

  async delete(id: bigint): Promise<void> {
    const existing = await this.prisma.property.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Property not found');
    }

    await this.prisma.property.delete({ where: { id } });
  }
}
