import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

// Emits (pageChange) — parent owns the data.

@Component({
  selector: 'app-pagination',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagination.component.html'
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
