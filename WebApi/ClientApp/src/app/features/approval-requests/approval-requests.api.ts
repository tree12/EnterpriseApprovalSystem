import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import {
  ApprovalRequestDetail, ApprovalRequestSummary, CreateDraftCommand,
  RequestScope, UpdateDraftCommand
} from '@core/models/approval-request.models';
import { PaginatedList } from '@core/models/paginated-list.model';
import { RequestStatus } from '@core/models/request-status.enum';

// Typed wrapper over `/api/approvalrequests/*`. One method per use case.

export interface ListQuery {
  scope: RequestScope;
  status?: RequestStatus | null;
  pageNumber?: number;
  pageSize?: number;
}

@Injectable({ providedIn: 'root' })
export class ApprovalRequestsApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/approvalrequests`;

  // ─── Read ───────────────────────────────────────────────────────────

  list(query: ListQuery): Observable<PaginatedList<ApprovalRequestSummary>> {
    let params = new HttpParams()
      .set('scope',      query.scope)
      .set('pageNumber', query.pageNumber ?? 1)
      .set('pageSize',   query.pageSize   ?? 20);

    if (query.status !== null && query.status !== undefined) {
      params = params.set('status', query.status);
    }

    return this.http.get<PaginatedList<ApprovalRequestSummary>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<ApprovalRequestDetail> {
    return this.http.get<ApprovalRequestDetail>(`${this.baseUrl}/${id}`);
  }

  // ─── Write ──────────────────────────────────────────────────────────

  createDraft(command: CreateDraftCommand): Observable<number> {
    return this.http.post<number>(this.baseUrl, command);
  }

  updateDraft(command: UpdateDraftCommand): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${command.id}`, command);
  }

  // ─── Workflow transitions ──────────────────────────────────────────

  submit(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/submit`, {});
  }

  approve(id: number, comment: string | null): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/approve`, { comment });
  }

  reject(id: number, reason: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/reject`, { reason });
  }

  pay(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/pay`, {});
  }

  // ─── Attachments ───────────────────────────────────────────────────

  uploadAttachment(requestId: number, file: File): Observable<number> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http.post<number>(`${this.baseUrl}/${requestId}/attachments`, form);
  }
}
