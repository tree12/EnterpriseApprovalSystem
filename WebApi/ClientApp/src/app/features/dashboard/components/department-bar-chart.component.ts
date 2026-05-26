import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

import { DepartmentApprovedTotal } from '@core/models/dashboard.models';

// Bar chart of approved totals by department. Pure visualisation —
// chartData is derived from the `data` input via computed().

@Component({
  selector: 'app-department-bar-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BaseChartDirective],
  templateUrl: './department-bar-chart.component.html'
})
export class DepartmentBarChartComponent {
  readonly data = input.required<DepartmentApprovedTotal[]>();

  protected readonly chartData = computed<ChartData<'bar'>>(() => ({
    labels: this.data().map(d => d.departmentName),
    datasets: [
      {
        label: 'Approved (THB)',
        data: this.data().map(d => d.totalAmount),
        backgroundColor: '#2563eb',
        borderRadius: 6,
        maxBarThickness: 48
      }
    ]
  }));

  protected readonly chartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => `${ctx.dataset.label}: ${formatBaht(Number(ctx.raw ?? 0))}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: v => formatBaht(Number(v))
        }
      }
    }
  };
}

// Local helper — keeps the formatter out of the template.
function formatBaht(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
}
