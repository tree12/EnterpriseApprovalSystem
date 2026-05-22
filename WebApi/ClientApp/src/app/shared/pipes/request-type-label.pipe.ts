import { Pipe, PipeTransform } from '@angular/core';

import { RequestType } from '@core/models/request-type.enum';

const LABELS: Readonly<Record<RequestType, string>> = {
  [RequestType.ExpenseClaim]:       'Expense Claim',
  [RequestType.ProcurementRequest]: 'Procurement Request'
};

@Pipe({ name: 'requestTypeLabel', standalone: true })
export class RequestTypeLabelPipe implements PipeTransform {
  transform(value: RequestType | null | undefined): string {
    if (value === null || value === undefined) return '';
    return LABELS[value] ?? `Type ${value}`;
  }
}
