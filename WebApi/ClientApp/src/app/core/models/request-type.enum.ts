// Mirrors Domain/Enums/RequestType.cs.
export enum RequestType {
  ExpenseClaim       = 1,
  ProcurementRequest = 2
}

export const ALL_REQUEST_TYPES: readonly RequestType[] = [
  RequestType.ExpenseClaim,
  RequestType.ProcurementRequest
] as const;
