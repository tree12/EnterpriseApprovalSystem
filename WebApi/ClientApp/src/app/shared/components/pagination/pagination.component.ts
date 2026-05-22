import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

// ---------------------------------------------------------------------------
// <app-pagination> — emits page-change events, doesn't own the data.
// Parent supplies `pageNumber`, `totalPages`, `totalCount`; on click we emit
// the requested page number through (pageChange).
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center justify-between border-t border-slate-200 pt-4">
      <p class="text-sm text-slate-600">
        Page <span class="font-medium">{{ pageNumber() }}</span> of
        <span class="font-medium">{{ totalPages() }}</span>
        <span class="text-slate-400"> · {{ totalCount() }} items total</span>
      </p>
      <div class="flex gap-2">
        <button
          type="button"
          class="btn-secondary"
          [disabled]="!hasPrevious()"
          (click)="goTo(pageNumber() - 1)"
        >Previous</button>
        <button
          type="button"
          class="btn-secondary"
          [disabled]="!hasNext()"
          (click)="goTo(pageNumber() + 1)"
        >Next</button>
      </div>
    </div>
  `
})
export class PaginationComponent {
  readonly pageNumber = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly totalCount = input.required<number>();

  readonly pageChange = output<number>();

  protected readonly hasPrevious = computed(() => this.pageNumber() > 1);
  protected readonly hasNext     = computed(() => this.pageNumber() < this.totalPages());

  protected goTo(target: number): void {
    if (target < 1 || target > this.totalPages()) return;
    this.pageChange.emit(target);
  }
}
