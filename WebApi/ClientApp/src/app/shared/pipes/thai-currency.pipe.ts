import { Pipe, PipeTransform } from '@angular/core';

// ---------------------------------------------------------------------------
// thaiCurrency — formats a number as Thai Baht with thousands separators,
// using the en-US locale so the output reads naturally in English ("THB
// 1,234.56" rather than "฿1,234.56"). The currency itself stays THB because
// that is the domain currency for this system.
// Renders an em-dash for null/undefined/NaN so empty cells stay visually
// quiet instead of showing "0.00" (which is meaningful in this domain).
// ---------------------------------------------------------------------------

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
