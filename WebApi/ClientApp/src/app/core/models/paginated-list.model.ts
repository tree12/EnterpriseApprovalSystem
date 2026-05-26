// Mirrors Application/Common/Models/PaginatedList.cs.
// `HasPrevious`/`HasNext`/`TotalPages` are computed server-side and sent back
// over the wire, so we just type them as plain readonly fields here.
export interface PaginatedList<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}
