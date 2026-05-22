import { Pipe, PipeTransform } from '@angular/core';

import { AuditActionType } from '@core/models/audit-action-type.enum';

const LABELS: Readonly<Record<AuditActionType, string>> = {
  [AuditActionType.Created]:         'Created',
  [AuditActionType.Updated]:         'Updated',
  [AuditActionType.Submitted]:       'Submitted',
  [AuditActionType.Approved]:        'Approved',
  [AuditActionType.Rejected]:        'Rejected',
  [AuditActionType.Paid]:            'Paid',
  [AuditActionType.AttachmentAdded]: 'Attachment Added',
  [AuditActionType.Login]:           'Logged In'
};

@Pipe({ name: 'auditActionLabel', standalone: true })
export class AuditActionLabelPipe implements PipeTransform {
  transform(value: AuditActionType | null | undefined): string {
    if (value === null || value === undefined) return '';
    return LABELS[value] ?? `Action ${value}`;
  }
}
