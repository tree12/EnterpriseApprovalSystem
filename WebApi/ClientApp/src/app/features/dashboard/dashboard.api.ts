import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiClientService } from '@core/http/api-client.service';
import { DashboardMetrics } from '@core/models/dashboard.models';

// ---------------------------------------------------------------------------
// DashboardApi — typed wrapper around /api/dashboard endpoints.
// One narrow seam per feature keeps backend dependencies explicit.
// ---------------------------------------------------------------------------

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly api = inject(ApiClientService);

  getMetrics(): Observable<DashboardMetrics> {
    return this.api.get<DashboardMetrics>('dashboard/metrics');
  }
}
