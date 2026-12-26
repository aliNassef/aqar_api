import type { PaginatedData, PaginationArgs, PaginationMeta } from './pagination.types.js';

export function getPaginationArgs(page: number, limit: number): PaginationArgs {
  return {
    skip: (page - 1) * limit,
    take: limit,
  };
}

export function createPaginatedData<T>(
  items: T[],
  total: number,
  page: number,
  limit: number,
): PaginatedData<T> {
  const totalPages = Math.ceil(total / limit);
  const pagination: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };

  return { items, pagination };
}
