import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiClientService } from '@core/http/api-client.service';
import { AuditLog, AuditLogFilter } from '@core/models/audit-log.models';
import { PaginatedList } from '@core/models/paginated-list.model';

// ---------------------------------------------------------------------------
// AuditLogsApi — typed wrapper around /api/auditlogs.
// ---------------------------------------------------------------------------

@Injectable({ providedIn: 'root' })
export class AuditLogsApi {
  private readonly api = inject(ApiClientService);

  list(filter: AuditLogFilter = {}): Observable<PaginatedList<AuditLog>> {
    return this.api.get<PaginatedList<AuditLog>>('auditlogs', {
      entityName: filter.entityName ?? null,
      entityId:   filter.entityId   ?? null,
      pageNumber: filter.pageNumber ?? 1,
      pageSize:   filter.pageSize   ?? 20
    });
  }
}
