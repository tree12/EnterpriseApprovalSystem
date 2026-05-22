import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiClientService } from '@core/http/api-client.service';
import {
  ApprovalRequestDetail, ApprovalRequestSummary, CreateDraftCommand,
  RequestScope, UpdateDraftCommand
} from '@core/models/approval-request.models';
import { PaginatedList } from '@core/models/paginated-list.model';
import { RequestStatus } from '@core/models/request-status.enum';

// ---------------------------------------------------------------------------
// ApprovalRequestsApi — typed wrapper over `/api/approvalrequests/*`.
//
// One method per HTTP endpoint, named after the use case rather than the
// verb. Feature pages call these directly; they never reach for HttpClient.
// ---------------------------------------------------------------------------

export interface ListQuery {
  scope: RequestScope;
  status?: RequestStatus | null;
  pageNumber?: number;
  pageSize?: number;
}

@Injectable({ providedIn: 'root' })
export class ApprovalRequestsApi {
  private readonly api = inject(ApiClientService);

  // ─── Read ───────────────────────────────────────────────────────────

  list(query: ListQuery): Observable<PaginatedList<ApprovalRequestSummary>> {
    return this.api.get<PaginatedList<ApprovalRequestSummary>>('approvalrequests', {
      scope:      query.scope,
      status:     query.status ?? null,
      pageNumber: query.pageNumber ?? 1,
      pageSize:   query.pageSize   ?? 20
    });
  }

  getById(id: number): Observable<ApprovalRequestDetail> {
    return this.api.get<ApprovalRequestDetail>(`approvalrequests/${id}`);
  }

  // ─── Write ──────────────────────────────────────────────────────────

  createDraft(command: CreateDraftCommand): Observable<number> {
    return this.api.post<number>('approvalrequests', command);
  }

  updateDraft(command: UpdateDraftCommand): Observable<void> {
    return this.api.put<void>(`approvalrequests/${command.id}`, command);
  }

  // ─── Workflow transitions ──────────────────────────────────────────

  submit(id: number): Observable<void> {
    return this.api.post<void>(`approvalrequests/${id}/submit`, {});
  }

  approve(id: number, comment: string | null): Observable<void> {
    return this.api.post<void>(`approvalrequests/${id}/approve`, { comment });
  }

  reject(id: number, reason: string): Observable<void> {
    return this.api.post<void>(`approvalrequests/${id}/reject`, { reason });
  }

  pay(id: number): Observable<void> {
    return this.api.post<void>(`approvalrequests/${id}/pay`, {});
  }

  // ─── Attachments ───────────────────────────────────────────────────

  uploadAttachment(requestId: number, file: File): Observable<number> {
    return this.api.upload<number>(`approvalrequests/${requestId}/attachments`, file);
  }
}
