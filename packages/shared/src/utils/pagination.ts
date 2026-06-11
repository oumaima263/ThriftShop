/**
 * Shared Pagination Utilities
 *
 * Eliminates duplicated page/limit parsing and response building
 * across API routes (codes, merchants, feedback, admin, etc.).
 */

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginationResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * Parse pagination query params with clamping.
 * @param query - Express-style req.query object (values are strings or undefined)
 * @param maxLimit - Upper bound for limit (default 100)
 */
export function parsePaginationParams(
  query: { page?: string; limit?: string },
  maxLimit = 100
): PaginationParams {
  const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  const limit = Math.min(Math.max(1, parseInt(query.limit || '20', 10) || 20), maxLimit);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

/**
 * Build a pagination response object from params and total count.
 */
export function buildPaginationResponse(
  params: PaginationParams,
  total: number
): PaginationResponse {
  return {
    page: params.page,
    limit: params.limit,
    total,
    totalPages: Math.ceil(total / params.limit),
  };
}
