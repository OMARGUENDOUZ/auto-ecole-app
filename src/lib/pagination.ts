import type { PaginatedResponse } from '@/src/types/common';

/**
 * Page renvoyée par Spring Data. Selon la configuration du back, les métadonnées sont
 * soit à la racine (number, size, totalElements...), soit dans un objet `page`.
 */
export interface SpringPage<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
  first?: boolean;
  last?: boolean;
  page?: {
    size?: number;
    number?: number;
    totalElements?: number;
    totalPages?: number;
  };
}

export function toPaginatedResponse<T>(data: SpringPage<T>): PaginatedResponse<T> {
  const meta = data.page ?? data;
  const content = data.content ?? [];
  const page = meta.number ?? 0;
  const size = meta.size ?? content.length;
  const totalElements = meta.totalElements ?? content.length;
  const totalPages = meta.totalPages ?? 1;

  return {
    content,
    totalElements,
    totalPages,
    page,
    size,
    first: data.first ?? page === 0,
    last: data.last ?? page >= totalPages - 1,
  };
}
