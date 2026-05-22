import { Pipe, PipeTransform } from '@angular/core';

import { RequestStatus } from '@core/models/request-status.enum';

// ---------------------------------------------------------------------------
// requestStatusLabel — turns a RequestStatus enum value into a human-readable
// label suitable for badges, tables, and detail screens.
// ---------------------------------------------------------------------------

const LABELS: Readonly<Record<RequestStatus, string>> = {
  [RequestStatus.Draft]:            'Draft',
  [RequestStatus.PendingManager]:   'Pending Manager',
  [RequestStatus.PendingHead]:      'Pending Department Head',
  [RequestStatus.PendingExecutive]: 'Pending Executive',
  [RequestStatus.Approved]:         'Approved',
  [RequestStatus.Rejected]:         'Rejected',
  [RequestStatus.Paid]:             'Paid'
};

@Pipe({ name: 'requestStatusLabel', standalone: true })
export class RequestStatusLabelPipe implements PipeTransform {
  transform(value: RequestStatus | null | undefined): string {
    if (value === null || value === undefined) return '';
    return LABELS[value] ?? `Status ${value}`;
  }
}
