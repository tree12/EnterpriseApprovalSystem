import { Pipe, PipeTransform } from '@angular/core';

// Formats a number as THB ("THB 1,234.56"). Returns em-dash for null/NaN
// so blank cells stay quiet — "0.00" is a meaningful value in this domain.

@Pipe({ name: 'thaiCurrency', standalone: true })
export class ThaiCurrencyPipe implements PipeTransform {
  private static readonly FORMATTER = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    return ThaiCurrencyPipe.FORMATTER.format(value);
  }
}
