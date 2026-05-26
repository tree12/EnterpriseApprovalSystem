import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import { AuditLog, AuditLogFilter } from '@core/models/audit-log.models';
import { PaginatedList } from '@core/models/paginated-list.model';

@Injectable({ providedIn: 'root' })
export class AuditLogsApi {
  private readonly http = inject(HttpClient);

  list(filter: AuditLogFilter = {}): Observable<PaginatedList<AuditLog>> {
    let params = new HttpParams()
      .set('pageNumber', filter.pageNumber ?? 1)
      .set('pageSize',   filter.pageSize   ?? 20);

    if (filter.entityName) params = params.set('entityName', filter.entityName);
    if (filter.entityId)   params = params.set('entityId',   filter.entityId);

    return this.http.get<PaginatedList<AuditLog>>(
      `${environment.apiBaseUrl}/auditlogs`,
      { params }
    );
  }
}
