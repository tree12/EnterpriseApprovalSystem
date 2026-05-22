// Mirrors Domain/Enums/RequestStatus.cs on the backend.
// Numeric values must stay in sync with the C# enum.
export enum RequestStatus {
  Draft            = 0,
  PendingManager   = 1,
  PendingHead      = 2,
  PendingExecutive = 3,
  Approved         = 4,
  Rejected         = 5,
  Paid             = 6
}

export const ALL_REQUEST_STATUSES: readonly RequestStatus[] = [
  RequestStatus.Draft,
  RequestStatus.PendingManager,
  RequestStatus.PendingHead,
  RequestStatus.PendingExecutive,
  RequestStatus.Approved,
  RequestStatus.Rejected,
  RequestStatus.Paid
] as const;

export const PENDING_STATUSES: readonly RequestStatus[] = [
  RequestStatus.PendingManager,
  RequestStatus.PendingHead,
  RequestStatus.PendingExecutive
] as const;

export function isPending(status: RequestStatus): boolean {
  return PENDING_STATUSES.includes(status);
}

export function isFinalized(status: RequestStatus): boolean {
  return status === RequestStatus.Approved
      || status === RequestStatus.Rejected
      || status === RequestStatus.Paid;
}
