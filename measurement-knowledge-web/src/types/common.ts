export type Numeric = number | string;

export interface ApiErrorBody {
  detail?: string;
}

export interface PaginationParams {
  skip?: number;
  limit?: number;
}
