export interface DirectoryPaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface PaginatedDirectoryResponse<
  T,
  TSummary = Record<string, number>,
> {
  items: T[];
  meta: DirectoryPaginationMeta;
  summary?: TSummary;
}