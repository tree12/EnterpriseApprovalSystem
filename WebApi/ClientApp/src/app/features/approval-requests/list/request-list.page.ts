import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { Permissions } from '@core/models/permissions';
import {
  ApprovalRequestSummary, RequestScope
} from '@core/models/approval-request.models';
import { ALL_REQUEST_STATUSES, RequestStatus } from '@core/models/request-status.enum';
import { PaginatedList } from '@core/models/paginated-list.model';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { HasPermissionDirective } from '@shared/directives/has-permission.directive';
import { RequestStatusLabelPipe } from '@shared/pipes/request-status-label.pipe';
import { RequestTypeLabelPipe } from '@shared/pipes/request-type-label.pipe';
import { ThaiCurrencyPipe } from '@shared/pipes/thai-currency.pipe';

import { ApprovalRequestsApi } from '../approval-requests.api';

// One component drives three list views — route data.scope decides which.
// Filter state (status, page) lives in the URL so views are bookmarkable.

interface ScopeConfig {
  readonly title: string;
  readonly subtitle: string;
  readonly emptyTitle: string;
  readonly emptyMessage: string;
}

const SCOPE_META: Readonly<Record<RequestScope, ScopeConfig>> = {
  [RequestScope.Mine]: {
    title: 'My Requests',
    subtitle: 'All requests you have created',
    emptyTitle: 'No requests yet',
    emptyMessage: 'Click "New Request" to submit your first one'
  },
  [RequestScope.PendingMyApproval]: {
    title: 'My Inbox',
    subtitle: 'Requests waiting for your action',
    emptyTitle: 'Inbox is clear',
    emptyMessage: 'You\'re all caught up — nothing pending your review'
  },
  [RequestScope.All]: {
    title: 'All Requests',
    subtitle: 'Organisation-wide view for executives and finance',
    emptyTitle: 'No requests in the system',
    emptyMessage: 'Waiting for employees to submit the first request'
  }
};

const EMPTY_PAGE: PaginatedList<ApprovalRequestSummary> = {
  items: [], pageNumber: 1, pageSize: 20, totalCount: 0, totalPages: 0,
  hasPrevious: false, hasNext: false
};

@Component({
  selector: 'app-request-list-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe, RouterLink,
    PageHeaderComponent, LoadingSpinnerComponent, EmptyStateComponent,
    StatusBadgeComponent, PaginationComponent,
    HasPermissionDirective,
    RequestStatusLabelPipe, RequestTypeLabelPipe, ThaiCurrencyPipe
  ],
  templateUrl: './request-list.page.html'
})
export class RequestListPage {
  private readonly api    = inject(ApprovalRequestsApi);
  private readonly route  = inject(ActivatedRoute);
  private readonly router = inject(Router);

  // Static configuration derived from the route — does not change while the
  // user remains on this page (different scopes are different route entries).
  protected readonly scope = this.route.snapshot.data['scope'] as RequestScope;
  protected readonly meta  = SCOPE_META[this.scope];

  protected readonly page      = signal<PaginatedList<ApprovalRequestSummary>>(EMPTY_PAGE);
  protected readonly isLoading = signal(true);
  protected readonly Permissions = Permissions;
  protected readonly statusOptions = ALL_REQUEST_STATUSES;

  // Filter state sourced from the URL so refreshing keeps the view.
  private readonly queryParams = toSignal(
    this.route.queryParamMap,
    { initialValue: this.route.snapshot.queryParamMap }
  );

  protected readonly currentStatus = computed<RequestStatus | null>(() => {
    const raw = this.queryParams().get('status');
    if (raw === null) return null;
    const parsed = Number(raw);
    return Number.isInteger(parsed) ? (parsed as RequestStatus) : null;
  });

  protected readonly currentPage = computed<number>(() => {
    const raw = this.queryParams().get('page');
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
  });

  constructor() {
    // Re-fetch whenever route query params change.
    this.route.queryParamMap.subscribe(() => this.fetch());
  }

  protected onStatusChange(value: string): void {
    const status = value === '' ? null : Number(value);
    this.updateQueryParams({ status, page: 1 });
  }

  protected onPageChange(page: number): void {
    this.updateQueryParams({ page });
  }

  protected clearFilter(): void {
    this.updateQueryParams({ status: null, page: 1 });
  }

  private fetch(): void {
    this.isLoading.set(true);
    this.api
      .list({
        scope:      this.scope,
        status:     this.currentStatus(),
        pageNumber: this.currentPage(),
        pageSize:   20
      })
      .subscribe({
        next:  result => { this.page.set(result);     this.isLoading.set(false); },
        error: ()     => { this.page.set(EMPTY_PAGE); this.isLoading.set(false); }
      });
  }

  private updateQueryParams(patch: Record<string, unknown>): void {
    this.router.navigate([], {
      relativeTo:          this.route,
      queryParams:         patch,
      queryParamsHandling: 'merge'
    });
  }
}
