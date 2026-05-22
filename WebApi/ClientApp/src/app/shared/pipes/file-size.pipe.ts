import { Pipe, PipeTransform } from '@angular/core';

// ---------------------------------------------------------------------------
// fileSize — turns a byte count into "12.4 KB" / "3.1 MB" style strings.
// ---------------------------------------------------------------------------

const UNITS = ['B', 'KB', 'MB', 'GB'] as const;

@Pipe({ name: 'fileSize', standalone: true })
export class FileSizePipe implements PipeTransform {
  transform(bytes: number | null | undefined): string {
    if (bytes === null || bytes === undefined || bytes < 0) return '—';
    if (bytes === 0) return '0 B';

    let value = bytes;
    let unitIndex = 0;
    while (value >= 1024 && unitIndex < UNITS.length - 1) {
      value /= 1024;
      unitIndex++;
    }
    const formatted = value < 10 ? value.toFixed(1) : value.toFixed(0);
    return `${formatted} ${UNITS[unitIndex]}`;
  }
}
