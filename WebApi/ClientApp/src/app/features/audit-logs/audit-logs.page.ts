import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';

import { AuditActionType } from '@core/models/audit-action-type.enum';
import { AuditLog } from '@core/models/audit-log.models';
import { PaginatedList } from '@core/models/paginated-list.model';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';

import { AuditLogsApi } from './audit-logs.api';

// Read-only forensic trail. Backend is append-only — what shows here is
// what actually happened, period.

const EMPTY_PAGE: PaginatedList<AuditLog> = {
  items: [], pageNumber: 1, pageSize: 25, totalCount: 0, totalPages: 0,
  hasPrevious: false, hasNext: false
};

const ACTION_LABELS: Readonly<Record<AuditActionType, string>> = {
  [AuditActionType.Created]:         'Created',
  [AuditActionType.Updated]:         'Updated',
  [AuditActionType.Submitted]:       'Submitted',
  [AuditActionType.Approved]:        'Approved',
  [AuditActionType.Rejected]:        'Rejected',
  [AuditActionType.Paid]:            'Paid',
  [AuditActionType.AttachmentAdded]: 'Attachment Added',
  [AuditActionType.Login]:           'Logged In'
};

@Component({
  selector: 'app-audit-logs-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe, ReactiveFormsModule,
    PageHeaderComponent, LoadingSpinnerComponent, EmptyStateComponent, PaginationComponent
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

  protected readonly page      = signal<PaginatedList<AuditLog>>(EMPTY_PAGE);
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

  protected actionLabel(action: AuditActionType): string {
    return ACTION_LABELS[action] ?? `Action ${action}`;
  }

  private fetch(pageNumber: number): void {
    const { entityName, entityId } = this.filterForm.getRawValue();

    this.isLoading.set(true);
    this.api
      .list({
        entityName: entityName.trim() || null,
        entityId:   entityId.trim()   || null,
        pageNumber,
        pageSize: 25
      })
      .subscribe({
        next:  result => { this.page.set(result);     this.isLoading.set(false); },
        error: ()     => { this.page.set(EMPTY_PAGE); this.isLoading.set(false); }
      });
  }
}
