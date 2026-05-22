import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { AuthService } from '@core/auth/auth.service';
import { DashboardMetrics } from '@core/models/dashboard.models';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { ThaiCurrencyPipe } from '@shared/pipes/thai-currency.pipe';

import { DashboardApi } from './dashboard.api';
import { DepartmentBarChartComponent } from './components/department-bar-chart.component';
import { MetricCardComponent } from './components/metric-card.component';

// ---------------------------------------------------------------------------
// DashboardPage — manager / finance home screen.
//
// Loads `GET /dashboard/metrics` on init and renders:
//   * 2 metric cards: pending tasks for me, total approved this month.
//   * 1 bar chart:    approved amount by department (this month).
//
// All state is held in signals — the template stays declarative.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent,
    LoadingSpinnerComponent,
    MetricCardComponent,
    DepartmentBarChartComponent,
    ThaiCurrencyPipe
  ],
  templateUrl: './dashboard.page.html'
})
export class DashboardPage {
  private readonly api  = inject(DashboardApi);
  private readonly auth = inject(AuthService);

  protected readonly metrics   = signal<DashboardMetrics | null>(null);
  protected readonly isLoading = signal(true);

  protected readonly greeting = computed(() => {
    const name = this.auth.currentUser()?.fullName ?? '';
    const hour = new Date().getHours();
    const salutation =
      hour < 12 ? 'Good morning' :
      hour < 18 ? 'Good afternoon' :
                  'Good evening';
    return `${salutation}, ${name}`;
  });

  protected readonly monthLabel = computed(() => {
    const m = this.metrics();
    if (!m) return '';
    return new Date(m.year, m.month - 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
  });

  constructor() {
    this.loadMetrics();
  }

  protected refresh(): void {
    this.loadMetrics();
  }

  private loadMetrics(): void {
    this.isLoading.set(true);
    this.api.getMetrics().subscribe({
      next:    data => { this.metrics.set(data); this.isLoading.set(false); },
      error:   ()   => { this.isLoading.set(false); }   // toast handled by interceptor
    });
  }
}
