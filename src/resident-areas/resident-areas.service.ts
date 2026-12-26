import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { createPaginatedData, getPaginationArgs } from '../common/pagination/pagination.util.js';
import type { PaginatedData } from '../common/pagination/pagination.types.js';
import type { PaginationQueryDto } from '../common/pagination/pagination-query.dto.js';
import { CreateResidentAreaDto } from './dto/create-resident-area.dto.js';
import type { ResidentAreaResponseDto } from './dto/resident-area-response.dto.js';
import { UpdateResidentAreaDto } from './dto/update-resident-area.dto.js';

@Injectable()
export class ResidentAreasService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    query: PaginationQueryDto,
  ): Promise<PaginatedData<ResidentAreaResponseDto>> {
    const { page, limit } = query;
    const [areas, total] = await Promise.all([
      this.prisma.residentArea.findMany({
        ...getPaginationArgs(page, limit),
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
      }),
      this.prisma.residentArea.count(),
    ]);

    return createPaginatedData(
      areas.map((area) => this.toResponse(area)),
      total,
      page,
      limit,
    );
  }

  async findById(id: bigint): Promise<ResidentAreaResponseDto> {
    const area = await this.prisma.residentArea.findUnique({ where: { id } });
    if (!area) throw new NotFoundException('Resident area not found');
    return this.toResponse(area);
  }

  async create(dto: CreateResidentAreaDto): Promise<ResidentAreaResponseDto> {
    try {
      return this.toResponse(await this.prisma.residentArea.create({ data: dto }));
    } catch (error) {
      this.rethrowUniqueNameConflict(error);
      throw error;
    }
  }

  async update(
    id: bigint,
    dto: UpdateResidentAreaDto,
  ): Promise<ResidentAreaResponseDto> {
    await this.findById(id);
    try {
      return this.toResponse(
        await this.prisma.residentArea.update({ where: { id }, data: dto }),
      );
    } catch (error) {
      this.rethrowUniqueNameConflict(error);
      throw error;
    }
  }

  async delete(id: bigint): Promise<void> {
    await this.findById(id);
    await this.prisma.residentArea.delete({ where: { id } });
  }

  private toResponse(area: {
    id: bigint;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  }): ResidentAreaResponseDto {
    return { ...area, id: area.id.toString() };
  }

  private rethrowUniqueNameConflict(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('A resident area with this name already exists');
    }
  }
}
