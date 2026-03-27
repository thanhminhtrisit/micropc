export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  statusCode?: number;
}

export interface PaginationResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number?: number;     // current page (0-indexed)
  size?: number;       // page size
  first?: boolean;
  last?: boolean;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  statusCode?: number;
}
