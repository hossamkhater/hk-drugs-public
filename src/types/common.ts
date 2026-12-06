/**
 * Shared Common TypeScript Types
 */

/**
 * Base entity interface with standard timestamp and UUID tracking
 */
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at?: string;
}

/**
 * Standardized API response wrapper
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  } | null;
  timestamp: string;
}

/**
 * Standard pagination state for tables or lists
 */
export interface PaginationState {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/**
 * Common async loading status wrapper
 */
export interface AsyncState<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | string | null;
}

/**
 * Sort direction for search and listings
 */
export type SortDirection = "asc" | "desc";
