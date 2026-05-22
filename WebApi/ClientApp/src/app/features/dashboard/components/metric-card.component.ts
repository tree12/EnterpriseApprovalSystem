import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// ---------------------------------------------------------------------------
// <app-metric-card> — KPI tile with a label, large value, optional caption,
// and an emoji icon. Pure presentation; no dependencies.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-metric-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card-padded flex items-center gap-4">
      <div class="h-12 w-12 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center text-2xl">
        {{ icon() }}
      </div>
      <div class="min-w-0">
        <div class="text-xs font-medium text-slate-500 uppercase tracking-wide">{{ label() }}</div>
        <div class="text-2xl font-bold text-slate-900 truncate">{{ value() }}</div>
        @if (caption()) {
          <div class="text-xs text-slate-400 mt-0.5">{{ caption() }}</div>
        }
      </div>
    </div>
  `
})
export class MetricCardComponent {
  readonly label   = input.required<string>();
  readonly value   = input.required<string>();
  readonly caption = input<string>('');
  readonly icon    = input<string>('📈');
}
