import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

import { AuditLog } from '@core/models/audit-log.models';
import { EMPTY_PAGE, PaginatedList } from '@core/models/paginated-list.model';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { AuditActionLabelPipe } from '@shared/pipes/audit-action-label.pipe';

import { AuditLogsApi } from './audit-logs.api';

// ---------------------------------------------------------------------------
// AuditLogsPage — read-only forensic trail. Each row shows when something
// happened, who did it, what entity was touched, and the before/after JSON
// payloads. The backend enforces "no deletes" — what shows here is what
// actually happened, period.
//
// Filtering is intentionally minimal (entity name + entity id) — the same
// shape the backend query supports — to avoid drift.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-audit-logs-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe, ReactiveFormsModule,
    PageHeaderComponent, LoadingSpinnerComponent, EmptyStateComponent, PaginationComponent,
    AuditActionLabelPipe
  ],
  templateUrl: './audit-logs.page.html'
})
export class AuditLogsPage {
  private readonly api = inject(AuditLogsApi);
  private readonly fb  = inject(FormBuilder);

  protected readonly filterForm = this.fb.nonNullable.group({
    entityName: [''],
    entityId:   ['']
  });

  protected readonly page      = signal<PaginatedList<AuditLog>>(EMPTY_PAGE());
  protected readonly isLoading = signal(true);
  protected readonly expanded  = signal<Set<number>>(new Set());

  constructor() {
    this.fetch(1);
  }

  protected applyFilter(): void {
    this.fetch(1);
  }

  protected clearFilter(): void {
    this.filterForm.reset({ entityName: '', entityId: '' });
    this.fetch(1);
  }

  protected onPageChange(page: number): void {
    this.fetch(page);
  }

  /** Toggle showing the before/after JSON for a given log row. */
  protected toggleExpand(id: number): void {
    this.expanded.update(set => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected isExpanded(id: number): boolean {
    return this.expanded().has(id);
  }

  // -------------------------------------------------------------------------
  // Data fetching
  // -------------------------------------------------------------------------

  private fetch(pageNumber: number): void {
    const { entityName, entityId } = this.filterForm.getRawValue();
    this.isLoading.set(true);
    this.api
      .list({
        entityName: emptyToNull(entityName),
        entityId:   emptyToNull(entityId),
        pageNumber,
        pageSize: 25
      })
      .subscribe({
        next:  result => { this.page.set(result);    this.isLoading.set(false); },
        error: ()     => { this.page.set(EMPTY_PAGE()); this.isLoading.set(false); }
      });
  }
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}
