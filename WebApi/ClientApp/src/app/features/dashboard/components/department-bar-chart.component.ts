import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';

import { DepartmentApprovedTotal } from '@core/models/dashboard.models';

// ---------------------------------------------------------------------------
// <app-department-bar-chart> — horizontal-friendly bar chart of approved
// totals grouped by department for the current month. Data comes from the
// parent so this component stays a pure visualisation.
//
// We compute Chart.js inputs derived from the `data` input — every change
// of the input recalculates them, no manual subscription required.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-department-bar-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BaseChartDirective],
  template: `
    <div class="card-padded">
      <div class="flex items-baseline justify-between mb-4">
        <h3 class="text-base font-semibold text-slate-800">Approved amount by department (this month)</h3>
        <span class="text-xs text-slate-400">Unit: THB</span>
      </div>

      @if (data().length === 0) {
        <p class="text-sm text-slate-500 py-8 text-center">No data for this month yet</p>
      } @else {
        <div class="h-64">
          <canvas
            baseChart
            [type]="'bar'"
            [data]="chartData()"
            [options]="chartOptions"
          ></canvas>
        </div>
      }
    </div>
  `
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
