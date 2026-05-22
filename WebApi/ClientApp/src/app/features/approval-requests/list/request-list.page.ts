import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

import { Permissions } from '@core/models/permissions';
import { RequestScope } from '@core/models/approval-request.models';
import { ALL_REQUEST_STATUSES, RequestStatus } from '@core/models/request-status.enum';
import { EMPTY_PAGE, PaginatedList } from '@core/models/paginated-list.model';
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
import { ApprovalRequestSummary } from '@core/models/approval-request.models';

// ---------------------------------------------------------------------------
// RequestListPage — drives three URL-routed views with one component:
//
//   /requests          → scope=Mine               "My Requests"
//   /requests/inbox    → scope=PendingMyApproval  "My Inbox"
//   /requests/all      → scope=All                "All Requests"
//
// The route's `data.scope` decides the scope; the table and filter UI are
// otherwise identical, so we keep ONE component instead of three.
//
// All filter state lives in the URL query string (status, page) so users can
// bookmark and share filtered views.
// ---------------------------------------------------------------------------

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

  // Live page state.
  protected readonly page      = signal<PaginatedList<ApprovalRequestSummary>>(EMPTY_PAGE());
  protected readonly isLoading = signal(true);
  protected readonly Permissions = Permissions;
  protected readonly statusOptions = ALL_REQUEST_STATUSES;

  // Filter signals — sourced from the URL so refreshing keeps the view.
  protected readonly queryParams = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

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

  // -------------------------------------------------------------------------
  // Event handlers — these write to the URL; fetch() re-runs reactively.
  // -------------------------------------------------------------------------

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

  // -------------------------------------------------------------------------
  // Data fetching
  // -------------------------------------------------------------------------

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
        next:  result => { this.page.set(result);    this.isLoading.set(false); },
        error: ()     => { this.page.set(EMPTY_PAGE()); this.isLoading.set(false); }
      });
  }

  private updateQueryParams(patch: Record<string, unknown>): void {
    this.router.navigate([], {
      relativeTo:        this.route,
      queryParams:       patch,
      queryParamsHandling: 'merge'
    });
  }
}
