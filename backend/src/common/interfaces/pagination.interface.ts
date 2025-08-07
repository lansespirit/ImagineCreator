/**
 * Pagination parameters for queries
 */
export interface PaginationOptions {
  page: number;
  limit: number;
  offset?: number;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  firstPage: number;
  lastPage: number;
}

/**
 * Paginated result
 */
export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

/**
 * Pagination utility functions
 */
export class PaginationUtil {
  /**
   * Calculate pagination metadata
   */
  static calculateMeta(
    total: number,
    page: number,
    limit: number,
  ): PaginationMeta {
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      total,
      page,
      limit,
      totalPages,
      hasNextPage,
      hasPreviousPage,
      firstPage: 1,
      lastPage: totalPages,
    };
  }

  /**
   * Calculate offset from page and limit
   */
  static calculateOffset(page: number, limit: number): number {
    return (page - 1) * limit;
  }

  /**
   * Validate pagination parameters
   */
  static validateParams(page: number, limit: number): {
    page: number;
    limit: number;
  } {
    const validPage = Math.max(1, Math.floor(page)) || 1;
    const validLimit = Math.min(100, Math.max(1, Math.floor(limit))) || 20;

    return {
      page: validPage,
      limit: validLimit,
    };
  }

  /**
   * Create pagination links
   */
  static createLinks(
    baseUrl: string,
    meta: PaginationMeta,
  ): {
    first?: string;
    prev?: string;
    next?: string;
    last?: string;
  } {
    const links: any = {};

    if (meta.page > 1) {
      links.first = `${baseUrl}?page=1&limit=${meta.limit}`;
      links.prev = `${baseUrl}?page=${meta.page - 1}&limit=${meta.limit}`;
    }

    if (meta.hasNextPage) {
      links.next = `${baseUrl}?page=${meta.page + 1}&limit=${meta.limit}`;
      links.last = `${baseUrl}?page=${meta.lastPage}&limit=${meta.limit}`;
    }

    return links;
  }
}